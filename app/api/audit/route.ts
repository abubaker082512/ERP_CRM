import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";
import { WorkspaceAuditLog } from "@/lib/auditLogger";

export const dynamic = "force-dynamic";

export interface ApprovalThresholdRule {
  module: string;
  thresholdAmount: number;
  requireRole: string;
}

const DEFAULT_THRESHOLDS: ApprovalThresholdRule[] = [
  { module: "expense", thresholdAmount: 500, requireRole: "Manager" },
  { module: "purchase", thresholdAmount: 1000, requireRole: "Finance" },
  { module: "sales_discount", thresholdAmount: 15, requireRole: "Admin" },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;
  if (!rawCompanyId && !email) {
    return NextResponse.json({ success: true, logs: [], thresholds: DEFAULT_THRESHOLDS });
  }
  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Forbidden" }, { status: 403 });
  }
  const [logs, thresholdsRaw] = await Promise.all([
    readClusterCollection<WorkspaceAuditLog[]>(clusterId, "workspace_audit_logs", []),
    readClusterCollection<ApprovalThresholdRule[]>(clusterId, "approval_thresholds", []),
  ]);
  const thresholds = thresholdsRaw.length > 0 ? thresholdsRaw : DEFAULT_THRESHOLDS;
  return NextResponse.json({ success: true, clusterId, logs, thresholds }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.owner_email || body.email || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(body.company_id || body.cluster_id, email);
    const access = await verifyClusterAccess(clusterId, email);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Forbidden" }, { status: 403 });
    }

    if (body.action === "save_thresholds" && Array.isArray(body.thresholds)) {
      await writeClusterCollection(clusterId, "approval_thresholds", body.thresholds, { ownerEmail: email });
      return NextResponse.json({ success: true, thresholds: body.thresholds });
    }

    const existing = await readClusterCollection<WorkspaceAuditLog[]>(clusterId, "workspace_audit_logs", []);
    const item: WorkspaceAuditLog = {
      id: `AUD-${Date.now().toString().slice(-6)}`,
      actor: String(body.actor || email || "Workspace User"),
      module: String(body.module || "workspace"),
      action: String(body.auditAction || body.action || "update"),
      recordId: String(body.recordId || ""),
      summary: String(body.summary || "Recorded workspace action"),
      timestamp: new Date().toISOString(),
    };
    const next = [item, ...existing].slice(0, 250);
    await writeClusterCollection(clusterId, "workspace_audit_logs", next, { ownerEmail: email });
    return NextResponse.json({ success: true, log: item, logs: next });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Audit API error" }, { status: 400 });
  }
}
