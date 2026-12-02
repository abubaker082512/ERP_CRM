import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
  saveBuyerPortalRoutePointer,
  resolveBuyerPortalRoute,
} from "@/lib/tenantClusterDb";
import { resolveViewerAccess, maskSensitiveFields } from "@/lib/rbacGuard";

export const dynamic = "force-dynamic";

export interface BuyerAccount {
  id: string;
  name: string;
  contactEmail: string;
  vertical: string; // Insurance, Solar, Home Services, B2B, Telecom, Custom
  portalToken: string;
  hostCenterName: string;
  agreementVersion: string; // e.g. "IO-v1.0"
  billingModel: "CPL" | "CPA" | "RevShare" | "Fixed" | "Hybrid";
  payoutRate?: number; // Masked from floor agents!
  revSharePct?: number;
  bufferSeconds: number; // e.g. 90s or 120s
  dailyCap: number;
  monthlyCap: number;
  duplicateWindowDays: number;
  didNumber: string;
  operatingHours: string; // e.g. "09:00-20:00 EST"
  conversionThresholdPct: number;
  disputeDeadlineHours: number;
  creditLimit: number;
  operationalGuidelines: string; // Visible to agents!
  status: "active" | "paused";
  agreementHistory: {
    version: string;
    billingModel: string;
    payoutRate: number;
    bufferSeconds: number;
    updatedAt: string;
    updatedBy: string;
  }[];
  createdAt: string;
}

export interface BuyerDeliveredCall {
  id: string;
  buyerId: string;
  buyerName: string;
  campaign: string;
  leadId: string;
  leadName: string;
  maskedPhone: string;
  didUsed: string;
  agentName: string;
  agreementVersion: string;
  connectedSeconds: number;
  bufferRequiredSeconds: number;
  bufferPassed: boolean;          // Distinct from billableApproved!
  billableApproved: boolean;      // Approved billable status after buffer/reconciliation
  scrubbed: boolean;              // True ONLY after Workspace Admin approves scrub!
  payoutAmount: number;
  disputeStatus: "none" | "disputed_pending" | "scrub_approved" | "dispute_rejected";
  disputeReason?: string;
  disputeEvidence?: string;
  recordingRequested: boolean;
  recordingApprovedUntil?: string | null; // Time-limited playback, no download
  deliveredAt: string;
}

export interface BuyerInvoiceRecord {
  id: string;
  invoiceNumber: string;
  buyerId: string;
  buyerName: string;
  agreementVersion: string;
  period: string;
  deliveredCallsCount: number;
  bufferPassedCount: number;
  billableCallsCount: number;
  scrubbedCallsCount: number;
  grossAmount: number;
  creditsApplied: number;
  bonusAdded: number;
  netAmount: number;
  amountPaid: number;
  balanceDue: number;
  currency: string;
  status: "draft" | "published" | "partially_paid" | "paid"; // Only published/paid visible in Buyer Portal!
  publishedBy?: string;
  createdAt: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const portalToken = (searchParams.get("token") || "").trim();

  // MODE A: Isolated External Buyer Portal Access (Token-Scoped — ZERO internal salaries, ZERO other buyers!)
  if (portalToken) {
    const route = await resolveBuyerPortalRoute(portalToken);
    if (!route) {
      return NextResponse.json({ success: false, error: "Invalid or expired Buyer Portal token." }, { status: 404 });
    }

    const [buyers, calls, invoices] = await Promise.all([
      readClusterCollection<BuyerAccount[]>(route.clusterId, "bpo_buyers", []),
      readClusterCollection<BuyerDeliveredCall[]>(route.clusterId, "bpo_delivered_calls", []),
      readClusterCollection<BuyerInvoiceRecord[]>(route.clusterId, "bpo_buyer_invoices", []),
    ]);

    const buyer = buyers.find((b) => b.id === route.buyerId && b.portalToken === portalToken);
    if (!buyer) {
      return NextResponse.json({ success: false, error: "Buyer account not active." }, { status: 403 });
    }

    // Strictly filter ONLY this buyer's records (including non-billable calls, and ONLY published invoices)
    const myCalls = calls
      .filter((c) => c.buyerId === buyer.id)
      .map((c) => ({
        id: c.id,
        campaign: c.campaign,
        leadName: c.leadName,
        maskedPhone: c.maskedPhone,
        didUsed: c.didUsed,
        agreementVersion: c.agreementVersion,
        connectedSeconds: c.connectedSeconds,
        bufferRequiredSeconds: c.bufferRequiredSeconds,
        bufferPassed: c.bufferPassed,
        billableApproved: c.billableApproved,
        scrubbed: c.scrubbed,
        payoutAmount: c.billableApproved && !c.scrubbed ? c.payoutAmount : 0,
        disputeStatus: c.disputeStatus,
        disputeReason: c.disputeReason,
        recordingRequested: c.recordingRequested,
        recordingPlaybackAvailable:
          Boolean(c.recordingApprovedUntil) && new Date(c.recordingApprovedUntil!).getTime() > Date.now(),
        recordingApprovedUntil: c.recordingApprovedUntil || null,
        deliveredAt: c.deliveredAt,
      }));

    const myInvoices = invoices.filter((inv) => inv.buyerId === buyer.id && inv.status !== "draft");

    return NextResponse.json(
      {
        success: true,
        mode: "external_buyer",
        hostCenterName: route.hostCenterName || buyer.hostCenterName,
        buyer: {
          id: buyer.id,
          name: buyer.name,
          vertical: buyer.vertical,
          agreementVersion: buyer.agreementVersion,
          billingModel: buyer.billingModel,
          payoutRate: buyer.payoutRate,
          bufferSeconds: buyer.bufferSeconds,
          dailyCap: buyer.dailyCap,
          monthlyCap: buyer.monthlyCap,
          didNumber: buyer.didNumber,
          operatingHours: buyer.operatingHours,
          disputeDeadlineHours: buyer.disputeDeadlineHours,
        },
        deliveredCalls: myCalls,
        invoices: myInvoices,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  // MODE B: Internal Call Center Workspace Access (Role-Masked: Floor Agents see operational rules, NOT payout rates!)
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;
  const viewerEmail = (searchParams.get("viewer_email") || email || "").trim().toLowerCase() || undefined;
  const viewerRole = searchParams.get("viewer_role") || undefined;

  if (!rawCompanyId && !email) {
    return NextResponse.json({ success: true, buyers: [], deliveredCalls: [], invoices: [] });
  }

  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
  }

  const { ctx, members } = await resolveViewerAccess(clusterId, viewerEmail, viewerRole);
  if (ctx.isDeactivated) {
    return NextResponse.json({ success: false, error: "DEACTIVATED_ACCOUNT" }, { status: 403 });
  }

  const [buyers, deliveredCalls, invoices] = await Promise.all([
    readClusterCollection<BuyerAccount[]>(clusterId, "bpo_buyers", []),
    readClusterCollection<BuyerDeliveredCall[]>(clusterId, "bpo_delivered_calls", []),
    readClusterCollection<BuyerInvoiceRecord[]>(clusterId, "bpo_buyer_invoices", []),
  ]);

  const maskedBuyers = buyers.map((b) =>
    maskSensitiveFields(b, ctx, { maskCommercialRates: true })
  );

  // Hierarchy privacy on delivered calls: Floor Agents see only their own delivered calls; Supervisors see their team's; Admins see all
  const scopedCalls =
    ctx.scope === "company" || ctx.scope === "multi_company"
      ? deliveredCalls
      : deliveredCalls.filter((c) => {
          const matchedAgent = members.find(
            (m) =>
              m.name.toLowerCase() === (c.agentName || "").toLowerCase() ||
              m.email.split("@")[0].toLowerCase() === (c.agentName || "").toLowerCase()
          );
          if (ctx.scope === "own") {
            return (
              (matchedAgent && matchedAgent.email.toLowerCase() === ctx.email) ||
              (c.agentName || "").toLowerCase().includes(ctx.email.split("@")[0] || "__none__")
            );
          }
          if (ctx.scope === "team") {
            return matchedAgent?.teamName && matchedAgent.teamName === ctx.member?.teamName;
          }
          if (ctx.scope === "department") {
            return matchedAgent?.department && matchedAgent.department === ctx.member?.department;
          }
          if (ctx.scope === "office") {
            return matchedAgent?.officeName && matchedAgent.officeName === ctx.member?.officeName;
          }
          return false;
        });

  return NextResponse.json(
    {
      success: true,
      mode: "internal_workspace",
      clusterId,
      viewerScope: ctx.scope,
      canViewCommercialRates: ctx.canViewCommercialBuyerRates,
      buyers: maskedBuyers,
      deliveredCalls: ctx.canViewCommercialBuyerRates
        ? scopedCalls
        : scopedCalls.map((c) => ({ ...c, payoutAmount: 0 })),
      invoices: ctx.canViewCommercialBuyerRates ? invoices : [],
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "");
    const nowIso = new Date().toISOString();

    // EXTERNAL BUYER ACTIONS (Token-authenticated: submit dispute/feedback or request time-limited recording)
    if (body.token && (action === "buyer_submit_feedback" || action === "buyer_request_recording")) {
      const route = await resolveBuyerPortalRoute(String(body.token));
      if (!route) {
        return NextResponse.json({ success: false, error: "Invalid Buyer Portal token" }, { status: 403 });
      }
      const calls = await readClusterCollection<BuyerDeliveredCall[]>(route.clusterId, "bpo_delivered_calls", []);
      const targetIds: string[] = Array.isArray(body.callIds) ? body.callIds : [String(body.callId || "")];

      if (action === "buyer_submit_feedback") {
        if (!String(body.evidence || "").trim() && body.feedbackType === "dispute") {
          return NextResponse.json(
            { success: false, error: "Disputes require supporting evidence/notes before review." },
            { status: 400 }
          );
        }
        const nextCalls = calls.map((c) => {
          if (c.buyerId !== route.buyerId || !targetIds.includes(c.id)) return c;
          // IMPORTANT: Buyer feedback NEVER auto-scrubs! Scrubbing only occurs after Workspace Admin approval.
          return {
            ...c,
            disputeStatus:
              body.feedbackType === "dispute" ? ("disputed_pending" as const) : c.disputeStatus,
            disputeReason: String(body.reason || "Buyer scrub/dispute request"),
            disputeEvidence: String(body.evidence || "Submitted via Buyer Portal"),
          };
        });
        await writeClusterCollection(route.clusterId, "bpo_delivered_calls", nextCalls);
        return NextResponse.json({ success: true, message: "Dispute submitted for Center Admin review." });
      }

      if (action === "buyer_request_recording") {
        const nextCalls = calls.map((c) =>
          c.buyerId === route.buyerId && targetIds.includes(c.id)
            ? { ...c, recordingRequested: true }
            : c
        );
        await writeClusterCollection(route.clusterId, "bpo_delivered_calls", nextCalls);
        return NextResponse.json({ success: true, message: "Recording playback requested (pending QA/Admin approval)." });
      }
    }

    // INTERNAL WORKSPACE ADMIN / BPO ACTIONS
    const email = String(body.owner_email || body.email || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(
      body.company_id || body.companyId || body.cluster_id || body.clusterId,
      email
    );
    const access = await verifyClusterAccess(clusterId, email);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
    }

    // 1. Onboard or Update Versioned Buyer IO/SLA Agreement
    if (action === "save_buyer") {
      const buyers = await readClusterCollection<BuyerAccount[]>(clusterId, "bpo_buyers", []);
      const existing = body.id ? buyers.find((b) => b.id === body.id) : undefined;
      const seq = buyers.length + 1;
      const buyerId = existing?.id || `BUY-${String(seq).padStart(3, "0")}`;
      const portalToken =
        existing?.portalToken ||
        `bpt_${buyerId.toLowerCase().replace(/[^a-z0-9]/g, "")}_${Math.random().toString(36).slice(2, 10)}`;
      const hostCenterName = String(body.hostCenterName || existing?.hostCenterName || "BPO Operations Center");

      const nextVerNum = existing ? existing.agreementHistory.length + 1 : 1;
      const agreementVersion = String(body.agreementVersion || `IO-v${nextVerNum}.0`);
      const billingModel = body.billingModel || existing?.billingModel || "CPL";
      const payoutRate = Number(body.payoutRate ?? existing?.payoutRate ?? 45);
      const bufferSeconds = Math.max(0, Number(body.bufferSeconds ?? existing?.bufferSeconds ?? 90));

      const buyerObj: BuyerAccount = {
        id: buyerId,
        name: String(body.name || existing?.name || "External Buyer Partner").trim(),
        contactEmail: String(body.contactEmail || existing?.contactEmail || "ops@buyer.com").trim(),
        vertical: String(body.vertical || existing?.vertical || "Insurance (Final Expense / ACA)"),
        portalToken,
        hostCenterName,
        agreementVersion,
        billingModel,
        payoutRate,
        revSharePct: Number(body.revSharePct ?? existing?.revSharePct ?? 0),
        bufferSeconds,
        dailyCap: Math.max(1, Number(body.dailyCap ?? existing?.dailyCap ?? 50)),
        monthlyCap: Math.max(1, Number(body.monthlyCap ?? existing?.monthlyCap ?? 1000)),
        duplicateWindowDays: Math.max(1, Number(body.duplicateWindowDays ?? existing?.duplicateWindowDays ?? 30)),
        didNumber: String(body.didNumber || existing?.didNumber || "+1-800-555-0199"),
        operatingHours: String(body.operatingHours || existing?.operatingHours || "09:00-21:00 EST"),
        conversionThresholdPct: Number(body.conversionThresholdPct ?? existing?.conversionThresholdPct ?? 12),
        disputeDeadlineHours: Number(body.disputeDeadlineHours ?? existing?.disputeDeadlineHours ?? 72),
        creditLimit: Number(body.creditLimit ?? existing?.creditLimit ?? 25000),
        operationalGuidelines: String(
          body.operationalGuidelines ||
            existing?.operationalGuidelines ||
            "Verify age 50-80, active checking/card, no nursing home, read TCPA consent verbatim before warm transfer."
        ),
        status: body.status || existing?.status || "active",
        agreementHistory: [
          {
            version: agreementVersion,
            billingModel,
            payoutRate,
            bufferSeconds,
            updatedAt: nowIso,
            updatedBy: email || "Admin",
          },
          ...(existing?.agreementHistory || []),
        ],
        createdAt: existing?.createdAt || nowIso,
      };

      const nextBuyers = existing
        ? buyers.map((b) => (b.id === buyerId ? buyerObj : b))
        : [buyerObj, ...buyers];

      await Promise.all([
        writeClusterCollection(clusterId, "bpo_buyers", nextBuyers, { ownerEmail: email }),
        saveBuyerPortalRoutePointer(portalToken, clusterId, buyerId, hostCenterName),
      ]);

      return NextResponse.json({
        success: true,
        buyer: buyerObj,
        portalUrl: `/buyer-portal?token=${portalToken}`,
        buyers: nextBuyers,
      });
    }

    // 2. Deliver Call Transfer to Eligible Buyer (Enforces Cap, Duplicate Rule & Distinct Buffer Pass vs. Billable)
    if (action === "deliver_call") {
      const [buyers, calls] = await Promise.all([
        readClusterCollection<BuyerAccount[]>(clusterId, "bpo_buyers", []),
        readClusterCollection<BuyerDeliveredCall[]>(clusterId, "bpo_delivered_calls", []),
      ]);

      const buyer = buyers.find((b) => b.id === body.buyerId);
      if (!buyer || buyer.status !== "active") {
        return NextResponse.json({ success: false, error: "Selected buyer is inactive or unavailable." }, { status: 400 });
      }

      // Backend Cap Enforcement
      const todayPrefix = nowIso.slice(0, 10);
      const deliveredToday = calls.filter(
        (c) => c.buyerId === buyer.id && c.deliveredAt.startsWith(todayPrefix)
      ).length;
      if (deliveredToday >= buyer.dailyCap) {
        return NextResponse.json(
          { success: false, code: "BUYER_CAP_REACHED", error: `Buyer daily cap (${buyer.dailyCap}) reached.` },
          { status: 400 }
        );
      }

      // Duplicate Window Check
      const rawPhone = String(body.phone || "").replace(/\D/g, "");
      const maskedPhone = rawPhone.length >= 4 ? `***-***-${rawPhone.slice(-4)}` : String(body.phone || "***-0000");
      const cutoffMs = Date.now() - buyer.duplicateWindowDays * 86400000;
      const isDuplicate =
        Boolean(rawPhone) &&
        calls.some(
          (c) =>
            c.buyerId === buyer.id &&
            c.maskedPhone.endsWith(rawPhone.slice(-4)) &&
            new Date(c.deliveredAt).getTime() >= cutoffMs &&
            body.forceAllowDuplicate !== true
        );
      if (isDuplicate) {
        return NextResponse.json(
          {
            success: false,
            code: "DUPLICATE_LEAD",
            error: `Phone already delivered to ${buyer.name} within ${buyer.duplicateWindowDays}-day duplicate window.`,
          },
          { status: 400 }
        );
      }

      const connectedSeconds = Math.max(0, Number(body.connectedSeconds ?? 115));
      const bufferPassed = connectedSeconds >= buyer.bufferSeconds;
      // Buffer pass is distinct from billable approval (can require QA/reconciliation or auto-qualify on CPL buffer)
      const billableApproved = body.billableApproved !== undefined ? Boolean(body.billableApproved) : bufferPassed;

      const callRec: BuyerDeliveredCall = {
        id: `BCALL-${Date.now().toString().slice(-6)}`,
        buyerId: buyer.id,
        buyerName: buyer.name,
        campaign: String(body.campaign || buyer.vertical),
        leadId: String(body.leadId || ""),
        leadName: String(body.leadName || "Qualified Lead"),
        maskedPhone,
        didUsed: String(body.didUsed || buyer.didNumber),
        agentName: String(body.agentName || "Fronter Agent"),
        agreementVersion: buyer.agreementVersion,
        connectedSeconds,
        bufferRequiredSeconds: buyer.bufferSeconds,
        bufferPassed,
        billableApproved,
        scrubbed: false,
        payoutAmount: bufferPassed ? Number(buyer.payoutRate || 0) : 0,
        disputeStatus: "none",
        recordingRequested: false,
        recordingApprovedUntil: null,
        deliveredAt: nowIso,
      };

      const nextCalls = [callRec, ...calls];
      await writeClusterCollection(clusterId, "bpo_delivered_calls", nextCalls, { ownerEmail: email });
      return NextResponse.json({ success: true, call: callRec, deliveredCalls: nextCalls });
    }

    // 3. Center Admin Resolves Buyer Dispute / Approves Scrub / Grants Time-Limited Recording Playback (24h, No Download)
    if (action === "resolve_dispute_or_recording") {
      const calls = await readClusterCollection<BuyerDeliveredCall[]>(clusterId, "bpo_delivered_calls", []);
      const nextCalls = calls.map((c) => {
        if (c.id !== body.callId) return c;
        if (body.approveRecording) {
          const expires = new Date(Date.now() + Number(body.hoursValid || 24) * 3600000).toISOString();
          return { ...c, recordingApprovedUntil: expires };
        }
        if (body.decision === "approve_scrub") {
          return {
            ...c,
            scrubbed: true,
            billableApproved: false,
            disputeStatus: "scrub_approved" as const,
          };
        }
        if (body.decision === "approve_billable") {
          return {
            ...c,
            scrubbed: false,
            billableApproved: true,
            disputeStatus: c.disputeStatus === "disputed_pending" ? ("dispute_rejected" as const) : c.disputeStatus,
          };
        }
        return { ...c, disputeStatus: "dispute_rejected" as const };
      });
      await writeClusterCollection(clusterId, "bpo_delivered_calls", nextCalls, { ownerEmail: email });
      return NextResponse.json({ success: true, deliveredCalls: nextCalls });
    }

    // 4. Generate Draft Buyer Invoice -> Admin Approves & Publishes -> Syncs to Accounting AR + Tracks Partial Payments/Credits
    if (action === "generate_buyer_invoice" || action === "publish_buyer_invoice" || action === "record_buyer_payment") {
      const [buyers, calls, invoices, accInvoices] = await Promise.all([
        readClusterCollection<BuyerAccount[]>(clusterId, "bpo_buyers", []),
        readClusterCollection<BuyerDeliveredCall[]>(clusterId, "bpo_delivered_calls", []),
        readClusterCollection<BuyerInvoiceRecord[]>(clusterId, "bpo_buyer_invoices", []),
        readClusterCollection<any[]>(clusterId, "accounting_invoices", []),
      ]);

      if (action === "generate_buyer_invoice") {
        const buyer = buyers.find((b) => b.id === body.buyerId);
        if (!buyer) return NextResponse.json({ success: false, error: "Buyer not found" }, { status: 404 });

        const buyerCalls = calls.filter((c) => c.buyerId === buyer.id);
        const bufferPassedCount = buyerCalls.filter((c) => c.bufferPassed).length;
        // Prevent double-counting scrubs: count ONLY billableApproved && !scrubbed!
        const billableCalls = buyerCalls.filter((c) => c.billableApproved && !c.scrubbed);
        const scrubbedCount = buyerCalls.filter((c) => c.scrubbed).length;
        const grossAmount = billableCalls.reduce((s, c) => s + Number(c.payoutAmount || buyer.payoutRate || 0), 0);
        const creditsApplied = Math.max(0, Number(body.creditsApplied || 0));
        const bonusAdded = Math.max(0, Number(body.bonusAdded || 0));
        const netAmount = Math.max(0, Number((grossAmount - creditsApplied + bonusAdded).toFixed(2)));

        const inv: BuyerInvoiceRecord = {
          id: `BINV-${Date.now().toString().slice(-5)}`,
          invoiceNumber: `INV/BUY/${buyer.id}/${invoices.length + 1}`,
          buyerId: buyer.id,
          buyerName: buyer.name,
          agreementVersion: buyer.agreementVersion,
          period: String(body.period || nowIso.slice(0, 7)),
          deliveredCallsCount: buyerCalls.length,
          bufferPassedCount,
          billableCallsCount: billableCalls.length,
          scrubbedCallsCount: scrubbedCount,
          grossAmount,
          creditsApplied,
          bonusAdded,
          netAmount,
          amountPaid: 0,
          balanceDue: netAmount,
          currency: String(body.currency || "USD"),
          status: "draft",
          createdAt: nowIso,
        };

        const nextInvs = [inv, ...invoices];
        await writeClusterCollection(clusterId, "bpo_buyer_invoices", nextInvs, { ownerEmail: email });
        return NextResponse.json({ success: true, invoice: inv, invoices: nextInvs });
      }

      if (action === "publish_buyer_invoice") {
        let publishedInv: BuyerInvoiceRecord | null = null;
        const nextInvs = invoices.map((inv) => {
          if (inv.id !== body.invoiceId) return inv;
          publishedInv = { ...inv, status: "published", publishedBy: email || "Admin" };
          return publishedInv;
        });
        await writeClusterCollection(clusterId, "bpo_buyer_invoices", nextInvs, { ownerEmail: email });

        if (publishedInv) {
          const arEntry = {
            id: (publishedInv as BuyerInvoiceRecord).id,
            name: (publishedInv as BuyerInvoiceRecord).invoiceNumber,
            customer: (publishedInv as BuyerInvoiceRecord).buyerName,
            amount_total: (publishedInv as BuyerInvoiceRecord).netAmount,
            state: "Posted",
            agreementVersion: (publishedInv as BuyerInvoiceRecord).agreementVersion,
            invoice_date: nowIso.slice(0, 10),
            created_at: nowIso,
          };
          await writeClusterCollection(clusterId, "accounting_invoices", [arEntry, ...accInvoices], {
            ownerEmail: email,
          });
        }
        return NextResponse.json({ success: true, invoice: publishedInv, invoices: nextInvs });
      }

      if (action === "record_buyer_payment") {
        const payAmt = Math.max(0, Number(body.amount || 0));
        let paidInvNum = "";
        let fullyPaid = false;
        const nextInvs = invoices.map((inv) => {
          if (inv.id !== body.invoiceId) return inv;
          paidInvNum = inv.invoiceNumber;
          const nextPaid = Math.min(inv.netAmount, Number((inv.amountPaid + payAmt).toFixed(2)));
          const nextBal = Math.max(0, Number((inv.netAmount - nextPaid).toFixed(2)));
          fullyPaid = nextBal === 0;
          return {
            ...inv,
            amountPaid: nextPaid,
            balanceDue: nextBal,
            status: nextBal === 0 ? ("paid" as const) : ("partially_paid" as const),
          };
        });
        await writeClusterCollection(clusterId, "bpo_buyer_invoices", nextInvs, { ownerEmail: email });

        if (fullyPaid && paidInvNum) {
          const updatedAcc = accInvoices.map((ai) =>
            ai.name === paidInvNum ? { ...ai, state: "Paid" } : ai
          );
          await writeClusterCollection(clusterId, "accounting_invoices", updatedAcc, { ownerEmail: email });
        }
        return NextResponse.json({ success: true, invoices: nextInvs });
      }
    }

    return NextResponse.json({ success: false, error: `Unknown buyer-portal action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Buyer portal error" }, { status: 500 });
  }
}
