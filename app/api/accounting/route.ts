import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";
import { appendAuditLog } from "@/lib/auditLogger";

export const dynamic = "force-dynamic";

const DEFAULT_JOURNALS = [
  { id: "j_sales", name: "Customer Invoices", code: "INV", type: "sale" },
  { id: "j_bills", name: "Vendor Bills", code: "BILL", type: "purchase" },
  { id: "j_bank", name: "Bank Operations", code: "BNK1", type: "bank" },
  { id: "j_cash", name: "Cash Register", code: "CSH1", type: "cash" },
  { id: "j_misc", name: "Miscellaneous Operations", code: "MISC", type: "general" },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;

  if (!rawCompanyId && !email) {
    return NextResponse.json({
      success: true,
      invoices: [],
      bills: [],
      entries: [],
      journals: DEFAULT_JOURNALS,
    });
  }

  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
  }

  const [invoices, bills, entries, journalsRaw, lockedPeriods] = await Promise.all([
    readClusterCollection<any[]>(clusterId, "accounting_invoices", []),
    readClusterCollection<any[]>(clusterId, "accounting_bills", []),
    readClusterCollection<any[]>(clusterId, "accounting_entries", []),
    readClusterCollection<any[] | null>(clusterId, "accounting_journals", null),
    readClusterCollection<string[]>(clusterId, "accounting_locked_periods", []),
  ]);

  const journals = Array.isArray(journalsRaw) && journalsRaw.length > 0 ? journalsRaw : DEFAULT_JOURNALS;

  const totalRevenue = (Array.isArray(invoices) ? invoices : []).reduce(
    (s, i) => s + Number(i.amount_total ?? i.amount ?? 0),
    0
  );
  const totalExpenses = (Array.isArray(bills) ? bills : []).reduce(
    (s, b) => s + Number(b.amount_total ?? b.amount ?? 0),
    0
  );

  return NextResponse.json(
    {
      success: true,
      clusterId,
      invoices,
      bills,
      entries,
      journals,
      lockedPeriods,
      summary: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalExpenses: Number(totalExpenses.toFixed(2)),
        netProfit: Number((totalRevenue - totalExpenses).toFixed(2)),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.owner_email || body.email || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(
      body.company_id || body.companyId || body.cluster_id || body.clusterId,
      email
    );

    const access = await verifyClusterAccess(clusterId, email);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
    }

    const action = body.action || "add_entry";
    const now = new Date().toISOString();
    const seq = Date.now().toString().slice(-5);
    const lockedPeriods = await readClusterCollection<string[]>(clusterId, "accounting_locked_periods", []);

    if (action === "lock_period" || action === "unlock_period") {
      const periodKey = String(body.period || now.slice(0, 7)).trim(); // YYYY-MM
      const nextPeriods =
        action === "lock_period"
          ? Array.from(new Set([...lockedPeriods, periodKey]))
          : lockedPeriods.filter((p) => p !== periodKey);
      await writeClusterCollection(clusterId, "accounting_locked_periods", nextPeriods, { ownerEmail: email });
      await appendAuditLog(clusterId, {
        actor: email || "Finance Admin",
        module: "accounting",
        action,
        recordId: periodKey,
        summary: `${action === "lock_period" ? "Locked" : "Unlocked"} fiscal period ${periodKey}`,
      }, email);
      return NextResponse.json({ success: true, clusterId, lockedPeriods: nextPeriods });
    }

    const postingDate = String(body.date || now.slice(0, 10));
    const postingPeriod = postingDate.slice(0, 7);
    if (lockedPeriods.includes(postingPeriod) && action !== "reverse_entry") {
      return NextResponse.json(
        {
          success: false,
          code: "PERIOD_LOCKED",
          error: `Accounting period ${postingPeriod} is locked by Admin. Use a reversal entry in an open period.`,
        },
        { status: 400 }
      );
    }

    if (action === "reverse_entry") {
      const entries = await readClusterCollection<any[]>(clusterId, "accounting_entries", []);
      const targetId = body.entryId || body.id;
      const orig = entries.find((e) => e.id === targetId);
      if (!orig) {
        return NextResponse.json({ success: false, error: "Original journal entry not found" }, { status: 404 });
      }
      const reversal = {
        id: `REV/${new Date().getFullYear()}/${seq}`,
        date: now.slice(0, 10),
        journal: orig.journal,
        partner: orig.partner,
        reference: `REVERSAL OF ${orig.id}: ${body.reason || "Authorized ledger reversal"}`,
        type: orig.type === "inflow" ? "outflow" : "inflow",
        amount: Number(orig.amount || 0),
        reversesEntryId: orig.id,
        status: "posted",
        created_at: now,
      };
      const updatedEntries = [
        reversal,
        ...entries.map((e) => (e.id === orig.id ? { ...e, reversedById: reversal.id } : e)),
      ];
      await writeClusterCollection(clusterId, "accounting_entries", updatedEntries, { ownerEmail: email });
      await appendAuditLog(clusterId, {
        actor: email || "Finance Admin",
        module: "accounting",
        action: "reverse_entry",
        recordId: String(orig.id),
        summary: `Reversed journal entry ${orig.id} → ${reversal.id}`,
      }, email);
      return NextResponse.json({ success: true, clusterId, reversal, entries: updatedEntries });
    }

    if (action === "create_invoice") {
      const invoices = await readClusterCollection<any[]>(clusterId, "accounting_invoices", []);
      const doc = {
        id: body.id || `INV/${new Date().getFullYear()}/${seq}`,
        name: body.name || `INV/${new Date().getFullYear()}/${seq}`,
        customer: String(body.customer || "Client").trim(),
        customer_name: String(body.customer || "Client").trim(),
        amount: Number(body.amount || 0),
        amount_total: Number(body.amount || 0),
        status: body.status || "Paid",
        state: "posted",
        date: now.slice(0, 10),
        created_at: now,
      };
      const next = [doc, ...invoices];
      await writeClusterCollection(clusterId, "accounting_invoices", next, { ownerEmail: email });
      return NextResponse.json({ success: true, clusterId, invoice: doc, invoices: next });
    }

    if (action === "pay_bill") {
      const [bills, entries] = await Promise.all([
        readClusterCollection<any[]>(clusterId, "accounting_bills", []),
        readClusterCollection<any[]>(clusterId, "accounting_entries", []),
      ]);
      const paidBill = bills.find((b) => b.id === body.id);
      const next = bills.map((b) =>
        b.id === body.id ? { ...b, status: "Paid", paidAt: now } : b
      );
      let nextEntries = entries;
      if (paidBill && paidBill.status !== "Paid") {
        const amt = Number(paidBill.amount_total ?? paidBill.amount ?? 0);
        const glEntry = {
          id: `GL-BILL-${Date.now().toString().slice(-6)}`,
          date: now.slice(0, 10),
          journal: "Vendor Bills",
          partner: paidBill.vendor_name || paidBill.vendor || "Supplier",
          reference: `Bill Payment: ${paidBill.name || paidBill.id}`,
          type: "outflow",
          amount: -Math.abs(amt),
          debitAccount: "2000 Accounts Payable",
          creditAccount: "1010 Bank",
          auto_gl: true,
          status: "posted",
          created_at: now,
        };
        nextEntries = [glEntry, ...entries];
      }
      await Promise.all([
        writeClusterCollection(clusterId, "accounting_bills", next, { ownerEmail: email }),
        writeClusterCollection(clusterId, "accounting_entries", nextEntries, { ownerEmail: email }),
      ]);
      await appendAuditLog(clusterId, {
        actor: email || "Finance Admin",
        module: "accounting",
        action: "pay_bill",
        recordId: String(body.id || ""),
        summary: `Paid vendor bill ${paidBill?.name || body.id} & posted auto-GL`,
      }, email);
      return NextResponse.json({ success: true, clusterId, bills: next, entries: nextEntries });
    }

    const entries = await readClusterCollection<any[]>(clusterId, "accounting_entries", []);
    const entry = {
      id: body.id || `JRN/${new Date().getFullYear()}/${seq}`,
      date: body.date || now.slice(0, 10),
      journal: body.journal || "Bank",
      partner: body.partner || "General Counterparty",
      reference: body.reference || "Manual Ledger Entry",
      type: body.type || "inflow",
      amount: Number(body.amount || 0),
      status: "posted",
      created_at: now,
    };
    const nextEntries = [entry, ...entries];
    await writeClusterCollection(clusterId, "accounting_entries", nextEntries, { ownerEmail: email });

    return NextResponse.json({ success: true, clusterId, entry, entries: nextEntries });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Accounting API error" },
      { status: 400 }
    );
  }
}
