"use client";

import { useEffect, useState } from "react";
import AppHeader from "@/components/layout/AppHeader";
import { useBranchContext } from "@/lib/branchContext";
import { CardGridSkeleton } from "@/components/shared/Skeletons";
import { Zap, Plus, Play, Trash2, CheckCircle2, Clock, Power, X } from "lucide-react";

type AutomationRule = {
  id: string;
  name: string;
  trigger: "crm_deal_won" | "inventory_low_stock" | "form_lead_received";
  action: "create_draft_invoice" | "create_project_task" | "create_draft_po";
  enabled: boolean;
  createdAt: string;
  lastRunAt?: string;
  runCount: number;
};

type AutomationRunLog = {
  id: string;
  ruleId: string;
  ruleName: string;
  trigger: string;
  action: string;
  summary: string;
  createdAt: string;
};

const TRIGGER_LABELS: Record<string, string> = {
  crm_deal_won: "CRM Deal Won",
  inventory_low_stock: "Low Stock <= Reorder",
  form_lead_received: "Public Form Lead Received",
};

const ACTION_LABELS: Record<string, string> = {
  create_draft_invoice: "Auto-Create Draft Invoice",
  create_project_task: "Auto-Create Follow-Up Task",
  create_draft_po: "Auto-Create Draft Purchase Order",
};

export default function AutomationsPage() {
  const { activeBranch } = useBranchContext();
  const companyId = activeBranch?.id || "";
  const [ownerEmail, setOwnerEmail] = useState("");
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [runs, setRuns] = useState<AutomationRunLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState<AutomationRule["trigger"]>("crm_deal_won");
  const [ruleAction, setRuleAction] = useState<AutomationRule["action"]>("create_draft_invoice");

  useEffect(() => {
    const em = typeof window !== "undefined" ? localStorage.getItem("user_email") || "" : "";
    setOwnerEmail(em);
  }, []);

  const loadAutomations = async () => {
    if (!companyId && !ownerEmail) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/automations?company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(ownerEmail)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const d = await res.json();
        setRules(Array.isArray(d.rules) ? d.rules : []);
        setRuns(Array.isArray(d.runs) ? d.runs : []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAutomations();
  }, [companyId, ownerEmail]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_rule",
        company_id: companyId,
        email: ownerEmail,
        name: name.trim(),
        trigger,
        ruleAction,
        enabled: true,
      }),
    });
    if (res.ok) {
      const d = await res.json();
      if (Array.isArray(d.rules)) setRules(d.rules);
      setName("");
      setIsModalOpen(false);
      showToast("Saved workflow automation rule!");
    }
  };

  const handleToggle = async (id: string) => {
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_rule", company_id: companyId, email: ownerEmail, id }),
    });
    if (res.ok) {
      const d = await res.json();
      if (Array.isArray(d.rules)) setRules(d.rules);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_rule", company_id: companyId, email: ownerEmail, id }),
    });
    if (res.ok) {
      const d = await res.json();
      if (Array.isArray(d.rules)) setRules(d.rules);
      showToast("Deleted automation rule.");
    }
  };

  const handleTestTrigger = async (rule: AutomationRule) => {
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "run_trigger",
        company_id: companyId,
        email: ownerEmail,
        trigger: rule.trigger,
        payload: {
          name: `Test Trigger (${rule.name})`,
          customer: activeBranch?.name || "Test Client",
          amount: 1250,
          productName: "Sample SKU",
          reorderQty: 20,
        },
      }),
    });
    if (res.ok) {
      const d = await res.json();
      if (Array.isArray(d.rules)) setRules(d.rules);
      if (Array.isArray(d.runs)) setRuns(d.runs);
      showToast(`Executed ${d.triggeredCount || 0} active rule(s) for ${TRIGGER_LABELS[rule.trigger]}!`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B101E] text-white flex flex-col">
      <AppHeader title="Workflow Automations" />

      <div className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">
              <Zap className="text-amber-400" size={22} /> Cross-Module Workflow Automations
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Trigger automatic invoices, follow-up tasks, and purchase orders when CRM, Inventory, or Web Forms fire.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={15} /> New Automation Rule
          </button>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            ✓ {toast}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-full"><CardGridSkeleton count={3} /></div>
          ) : rules.map((r) => (
            <div key={r.id} className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${r.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-gray-700 text-gray-400"}`}>
                    {r.enabled ? "Active" : "Paused"}
                  </span>
                  <span className="text-[11px] text-gray-400 font-mono">{r.runCount || 0} runs</span>
                </div>
                <h3 className="text-sm font-bold text-white">{r.name}</h3>
                <div className="mt-3 space-y-1 text-xs text-gray-300">
                  <div><span className="text-gray-500">When:</span> {TRIGGER_LABELS[r.trigger] || r.trigger}</div>
                  <div><span className="text-gray-500">Then:</span> {ACTION_LABELS[r.action] || r.action}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-gray-800">
                <button
                  onClick={() => handleToggle(r.id)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Power size={13} /> {r.enabled ? "Pause" : "Enable"}
                </button>
                <button
                  onClick={() => handleTestTrigger(r)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Play size={13} /> Test
                </button>
                <button
                  onClick={() => handleDelete(r.id)}
                  className="ml-auto p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                  title="Delete Rule"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#141A28] border border-gray-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Clock size={15} className="text-cyan-400" /> Execution History ({runs.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-800/70 text-xs">
            {runs.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No automation executions logged yet. Click &ldquo;Test&rdquo; on any active rule to verify.</div>
            ) : runs.slice(0, 20).map((run) => (
              <div key={run.id} className="px-5 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-bold text-white">{run.summary}</div>
                    <div className="text-[11px] text-gray-400">{run.ruleName} • {TRIGGER_LABELS[run.trigger] || run.trigger}</div>
                  </div>
                </div>
                <span className="text-[11px] text-gray-500 shrink-0">{new Date(run.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleSaveRule} className="bg-[#141A28] border border-gray-700 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs text-white">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-base font-bold">New Workflow Automation</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
            </div>
            <div>
              <label className="block text-gray-400 mb-1">Rule Name *</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Won Deal → Draft Invoice" className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-gray-400 mb-1">Trigger Event</label>
              <select value={trigger} onChange={(e) => setTrigger(e.target.value as any)} className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white">
                <option value="crm_deal_won">CRM Deal Won</option>
                <option value="inventory_low_stock">Inventory Low Stock</option>
                <option value="form_lead_received">Public Form Lead Received</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-400 mb-1">Automated Action</label>
              <select value={ruleAction} onChange={(e) => setRuleAction(e.target.value as any)} className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white">
                <option value="create_draft_invoice">Auto-Create Draft Invoice</option>
                <option value="create_project_task">Auto-Create Follow-Up Task</option>
                <option value="create_draft_po">Auto-Create Draft Purchase Order</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-gray-800 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold cursor-pointer">Save Rule</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
