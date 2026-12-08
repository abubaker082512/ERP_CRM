import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";
import { isGmailConfigured, sendBeraxisEmail } from "@/lib/gmailMailer";

export const dynamic = "force-dynamic";

export interface DispatchLog {
  id: string;
  channel: "email" | "whatsapp" | "sms";
  recipient: string;
  subject: string;
  status: "sent" | "queued" | "failed";
  provider: string;
  createdAt: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;
  if (!rawCompanyId && !email) {
    return NextResponse.json({ success: true, logs: [], config: {} });
  }
  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Forbidden" }, { status: 403 });
  }
  const [logs, config] = await Promise.all([
    readClusterCollection<DispatchLog[]>(clusterId, "outbound_dispatch_logs", []),
    readClusterCollection<Record<string, any>>(clusterId, "workspace_comms_config", {}),
  ]);
  return NextResponse.json({ success: true, clusterId, logs, config }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const ownerEmail = String(body.owner_email || body.email || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(body.company_id || body.cluster_id, ownerEmail);
    const access = await verifyClusterAccess(clusterId, ownerEmail);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Forbidden" }, { status: 403 });
    }

    if (body.action === "save_config") {
      const cfg = {
        whatsappWebhookUrl: String(body.whatsappWebhookUrl || "").trim(),
        smsWebhookUrl: String(body.smsWebhookUrl || "").trim(),
        senderName: String(body.senderName || "").trim(),
        updatedAt: new Date().toISOString(),
      };
      await writeClusterCollection(clusterId, "workspace_comms_config", cfg, { ownerEmail });
      return NextResponse.json({ success: true, config: cfg });
    }

    const channel: "email" | "whatsapp" | "sms" =
      body.channel === "whatsapp" ? "whatsapp" : body.channel === "sms" ? "sms" : "email";
    const recipient = String(body.to || body.recipient || ownerEmail || "").trim();
    const subject = String(body.subject || "BERAXIS Workspace Notification").trim();
    const text = String(body.text || body.message || "").trim();
    const html = String(body.html || `<div style="font-family:sans-serif;padding:16px;"><h3>${subject}</h3><p>${text.replace(/\n/g, "<br/>")}</p></div>`);

    if (!recipient) {
      return NextResponse.json({ success: false, error: "Recipient is required" }, { status: 400 });
    }

    const [logs, cfg] = await Promise.all([
      readClusterCollection<DispatchLog[]>(clusterId, "outbound_dispatch_logs", []),
      readClusterCollection<Record<string, any>>(clusterId, "workspace_comms_config", {}),
    ]);

    let status: DispatchLog["status"] = "queued";
    let provider = "beraxis-audit-queue";

    if (channel === "email") {
      if (isGmailConfigured()) {
        const res = await sendBeraxisEmail({ to: recipient, subject, html, text });
        status = res.sent ? "sent" : "queued";
        provider = res.sent ? "beraxis-smtp" : "beraxis-audit-queue";
      }
    } else if (channel === "whatsapp" && cfg?.whatsappWebhookUrl) {
      try {
        const whRes = await fetch(cfg.whatsappWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to: recipient, subject, message: text }),
        });
        status = whRes.ok ? "sent" : "queued";
        provider = "whatsapp-webhook";
      } catch {
        status = "queued";
      }
    } else if (channel === "sms" && cfg?.smsWebhookUrl) {
      try {
        const whRes = await fetch(cfg.smsWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to: recipient, message: text }),
        });
        status = whRes.ok ? "sent" : "queued";
        provider = "sms-webhook";
      } catch {
        status = "queued";
      }
    }

    const entry: DispatchLog = {
      id: `MSG-${Date.now().toString().slice(-6)}`,
      channel,
      recipient,
      subject,
      status,
      provider,
      createdAt: new Date().toISOString(),
    };
    const nextLogs = [entry, ...logs].slice(0, 100);
    await writeClusterCollection(clusterId, "outbound_dispatch_logs", nextLogs, { ownerEmail });

    return NextResponse.json({ success: true, dispatch: entry, logs: nextLogs });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Dispatch error" }, { status: 400 });
  }
}
