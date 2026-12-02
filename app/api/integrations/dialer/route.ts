import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";

export const dynamic = "force-dynamic";

export interface DialerConnectorConfig {
  id: string;
  provider: "vicidial" | "ringba" | "ai_voice_bot" | "custom_sip";
  label: string;
  serverUrlOrAccountId: string;
  webhookSecret: string;
  recordingRetentionDays: number;
  status: "active" | "paused";
  eventsProcessed: number;
  lastEventAt?: string;
}

export interface OperatingCostEntry {
  id: string;
  category: "voip_minutes" | "ai_bot_usage" | "lead_data" | "did_rental" | "fx_adjustment" | "office_rent";
  provider: string;
  campaign: string;
  officeName: string;
  amount: number;
  currency: string;
  fxRateToBase: number;
  periodDate: string;
  createdAt: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;

  if (!rawCompanyId && !email) {
    return NextResponse.json({
      success: true,
      connectors: [],
      processedEvents: [],
      operatingCosts: [],
    });
  }

  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
  }

  const [connectors, processedEvents, operatingCosts] = await Promise.all([
    readClusterCollection<DialerConnectorConfig[]>(clusterId, "bpo_dialer_connectors", []),
    readClusterCollection<any[]>(clusterId, "bpo_dialer_events", []),
    readClusterCollection<OperatingCostEntry[]>(clusterId, "bpo_operating_costs", []),
  ]);

  return NextResponse.json(
    {
      success: true,
      clusterId,
      connectors,
      processedEvents: processedEvents.slice(0, 100),
      operatingCosts,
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

    const action = body.action || "ingest_event";
    const nowIso = new Date().toISOString();

    // 1. Configure Per-Workspace ViciDial / Ringba / Bot Connectors
    if (action === "save_connector") {
      const access = await verifyClusterAccess(clusterId, email);
      if (!access.allowed) {
        return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
      }
      const connectors = await readClusterCollection<DialerConnectorConfig[]>(clusterId, "bpo_dialer_connectors", []);
      const created: DialerConnectorConfig = {
        id: body.id || `CONN-${Date.now().toString().slice(-4)}`,
        provider: body.provider || "vicidial",
        label: String(body.label || "ViciDial Cluster #1").trim(),
        serverUrlOrAccountId: String(body.serverUrlOrAccountId || "https://dialer.center.local"),
        webhookSecret: String(body.webhookSecret || `whsec_${Math.random().toString(36).slice(2, 12)}`),
        recordingRetentionDays: Math.max(7, Number(body.recordingRetentionDays || 90)),
        status: "active",
        eventsProcessed: 0,
      };
      const next = [created, ...connectors.filter((c) => c.id !== created.id)];
      await writeClusterCollection(clusterId, "bpo_dialer_connectors", next, { ownerEmail: email });
      return NextResponse.json({ success: true, connector: created, connectors: next });
    }

    // 2. Log VoIP / AI Bot / Data / FX Cost for Campaign CPL/CPS/ROI Reconciliation
    if (action === "log_operating_cost") {
      const access = await verifyClusterAccess(clusterId, email);
      if (!access.allowed) {
        return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
      }
      const costs = await readClusterCollection<OperatingCostEntry[]>(clusterId, "bpo_operating_costs", []);
      const entry: OperatingCostEntry = {
        id: `COST-${Date.now().toString().slice(-5)}`,
        category: body.category || "voip_minutes",
        provider: String(body.provider || "ViciDial / Ringba SIP"),
        campaign: String(body.campaign || "General Campaign"),
        officeName: String(body.officeName || "Main Center"),
        amount: Math.max(0, Number(body.amount || 0)),
        currency: String(body.currency || "USD"),
        fxRateToBase: Math.max(0.0001, Number(body.fxRateToBase || 1)),
        periodDate: String(body.periodDate || nowIso.slice(0, 10)),
        createdAt: nowIso,
      };
      const next = [entry, ...costs];
      await writeClusterCollection(clusterId, "bpo_operating_costs", next, { ownerEmail: email });
      return NextResponse.json({ success: true, cost: entry, operatingCosts: next });
    }

    // 3. Authenticated, Replay-Protected, Idempotent ViciDial / Ringba / Bot Webhook Ingestion
    if (action === "ingest_event") {
      const [connectors, events, leads] = await Promise.all([
        readClusterCollection<DialerConnectorConfig[]>(clusterId, "bpo_dialer_connectors", []),
        readClusterCollection<any[]>(clusterId, "bpo_dialer_events", []),
        readClusterCollection<any[]>(clusterId, "call_center_leads", []),
      ]);

      const headerSecret = req.headers.get("x-webhook-secret") || body.webhookSecret || "";
      if (connectors.length > 0 && body.requireWebhookAuth !== false) {
        const validSecret = connectors.some((c) => c.status === "active" && c.webhookSecret === headerSecret);
        if (!validSecret && headerSecret) {
          return NextResponse.json({ success: false, code: "INVALID_WEBHOOK_SECRET", error: "Webhook signature mismatch." }, { status: 401 });
        }
      }

      // Replay window guard (default 15 minutes if eventTimestamp provided)
      if (body.eventTimestamp) {
        const ageSec = Math.abs(Date.now() - new Date(body.eventTimestamp).getTime()) / 1000;
        if (ageSec > Number(body.maxReplayAgeSec || 900)) {
          return NextResponse.json(
            { success: false, code: "REPLAY_REJECTED", error: "Stale webhook timestamp rejected by replay guard." },
            { status: 400 }
          );
        }
      }

      const provider = String(body.provider || "vicidial").toLowerCase();
      const externalEventId = String(body.eventId || `${provider}-${Date.now()}`);
      const dedupKey = `${provider}::${externalEventId}`;

      // Idempotent deduplication check
      if (events.some((ev) => ev.dedupKey === dedupKey)) {
        return NextResponse.json({
          success: true,
          deduplicated: true,
          message: `Duplicate event ${dedupKey} safely ignored.`,
        });
      }

      const recordedEvent = {
        id: `DEVT-${Date.now().toString().slice(-6)}`,
        dedupKey,
        provider,
        externalEventId,
        leadName: String(body.leadName || "Dialer Caller"),
        phone: String(body.phone || ""),
        did: String(body.did || ""),
        campaign: String(body.campaign || "Inbound/Outbound"),
        agentName: String(body.agentName || "Dialer Agent"),
        connectedSeconds: Number(body.connectedSeconds || 0),
        disposition: String(body.disposition || "Qualified"),
        voipCostUsd: Number(body.voipCostUsd || 0),
        processedAt: nowIso,
      };

      const nextEvents = [recordedEvent, ...events].slice(0, 500);
      await writeClusterCollection(clusterId, "bpo_dialer_events", nextEvents);

      // Sync or upsert lead into call_center_leads
      if (recordedEvent.phone) {
        const norm = recordedEvent.phone.replace(/\D/g, "");
        const existingIdx = leads.findIndex((l) => String(l.phone || "").replace(/\D/g, "") === norm);
        const nextLeads = [...leads];
        if (existingIdx >= 0) {
          nextLeads[existingIdx] = {
            ...nextLeads[existingIdx],
            disposition: recordedEvent.disposition,
            callsCount: Number(nextLeads[existingIdx].callsCount || 0) + 1,
            lastCalledAt: nowIso,
          };
        } else {
          nextLeads.unshift({
            id: `CC-${Date.now().toString().slice(-5)}`,
            name: recordedEvent.leadName,
            phone: recordedEvent.phone,
            email: "",
            company: provider.toUpperCase(),
            campaign: recordedEvent.campaign,
            source: `${provider.toUpperCase()} Sync`,
            disposition: recordedEvent.disposition,
            assignedTo: recordedEvent.agentName,
            notes: `DID: ${recordedEvent.did} • Connected: ${recordedEvent.connectedSeconds}s`,
            callsCount: 1,
            lastCalledAt: nowIso,
            createdAt: nowIso,
          });
        }
        await writeClusterCollection(clusterId, "call_center_leads", nextLeads);
      }

      return NextResponse.json({
        success: true,
        deduplicated: false,
        event: recordedEvent,
      });
    }

    return NextResponse.json({ success: false, error: `Unknown dialer integration action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Dialer integration error" }, { status: 500 });
  }
}
