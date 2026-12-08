import { readClusterCollection, writeClusterCollection } from "@/lib/tenantClusterDb";

export interface WorkspaceAuditLog {
  id: string;
  actor: string;
  module: string;
  action: string;
  recordId: string;
  summary: string;
  timestamp: string;
}

export async function appendAuditLog(
  clusterId: string,
  entry: Omit<WorkspaceAuditLog, "id" | "timestamp">,
  ownerEmail?: string
): Promise<void> {
  try {
    const existing = await readClusterCollection<WorkspaceAuditLog[]>(clusterId, "workspace_audit_logs", []);
    const logItem: WorkspaceAuditLog = {
      id: `AUD-${Date.now().toString().slice(-6)}`,
      ...entry,
      timestamp: new Date().toISOString(),
    };
    await writeClusterCollection(clusterId, "workspace_audit_logs", [logItem, ...existing].slice(0, 250), {
      ownerEmail,
    });
  } catch {}
}
