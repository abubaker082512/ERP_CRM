import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";
import {
  DEFAULT_AUTOMATION_RULES,
  AutomationRule,
  AutomationRunLog,
  runAutomationTrigger,
} from "@/lib/automationsEngine";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;

  if (!rawCompanyId && !email) {
    return NextResponse.json({ success: true, rules: DEFAULT_AUTOMATION_RULES, runs: [] });
  }

  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Forbidden" }, { status: 403 });
  }

  const [rulesRaw, runs] = await Promise.all([
    readClusterCollection<AutomationRule[]>(clusterId, "workspace_automations", []),
    readClusterCollection<AutomationRunLog[]>(clusterId, "automation_runs", []),
  ]);

  const rules = rulesRaw.length > 0 ? rulesRaw : DEFAULT_AUTOMATION_RULES;
  return NextResponse.json({ success: true, clusterId, rules, runs }, { headers: { "Cache-Control": "no-store" } });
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

    const action = body.action || "save_rule";
    const existingRaw = await readClusterCollection<AutomationRule[]>(clusterId, "workspace_automations", []);
    const rules = existingRaw.length > 0 ? existingRaw : [...DEFAULT_AUTOMATION_RULES];

    if (action === "save_rule") {
      const rule: AutomationRule = {
        id: body.id || `AUTO-${Date.now().toString().slice(-5)}`,
        name: String(body.name || "Custom Workflow Rule").trim(),
        trigger: body.trigger || "crm_deal_won",
        action: body.ruleAction || body.targetAction || "create_draft_invoice",
        enabled: body.enabled !== false,
        createdAt: new Date().toISOString(),
        runCount: Number(body.runCount || 0),
      };
      const next = [rule, ...rules.filter((r) => r.id !== rule.id)];
      await writeClusterCollection(clusterId, "workspace_automations", next, { ownerEmail: email });
      return NextResponse.json({ success: true, rule, rules: next });
    }

    if (action === "toggle_rule") {
      const next = rules.map((r) => (r.id === body.id ? { ...r, enabled: !r.enabled } : r));
      await writeClusterCollection(clusterId, "workspace_automations", next, { ownerEmail: email });
      return NextResponse.json({ success: true, rules: next });
    }

    if (action === "delete_rule") {
      const next = rules.filter((r) => r.id !== body.id);
      await writeClusterCollection(clusterId, "workspace_automations", next, { ownerEmail: email });
      return NextResponse.json({ success: true, rules: next });
    }

    if (action === "run_trigger") {
      const createdRuns = await runAutomationTrigger(
        clusterId,
        body.trigger || "crm_deal_won",
        body.payload || {},
        email
      );
      const [updatedRules, allRuns] = await Promise.all([
        readClusterCollection<AutomationRule[]>(clusterId, "workspace_automations", []),
        readClusterCollection<AutomationRunLog[]>(clusterId, "automation_runs", []),
      ]);
      return NextResponse.json({
        success: true,
        triggeredCount: createdRuns.length,
        createdRuns,
        rules: updatedRules.length > 0 ? updatedRules : rules,
        runs: allRuns,
      });
    }

    return NextResponse.json({ success: false, error: "Unsupported automation action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Automation error" }, { status: 400 });
  }
}
