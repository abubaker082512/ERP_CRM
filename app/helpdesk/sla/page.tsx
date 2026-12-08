"use client";

import { useState, useEffect } from "react";
import StandardModuleHeader from "@/components/shared/StandardModuleHeader";
import { useBranchContext } from "@/lib/branchContext";
import { LifeBuoy, Clock, Shield, Plus, Trash2, Edit3, X } from "lucide-react";

const MENU_ITEMS = [
    { name: "Tickets", href: "/helpdesk" },
    { name: "Teams", href: "/helpdesk/teams" },
    { name: "SLA Policies", href: "/helpdesk/sla" },
    { name: "Reporting", href: "/helpdesk/reporting" },
    { name: "Configuration", href: "/helpdesk/configuration" },
];

type SLA = {
    id: string;
    name: string;
    target_type: string;
    target_duration: string;
    priority: string;
    team: string;
};

const DEFAULT_SLAS: SLA[] = [
    { id: "SLA/001", name: "Urgent Response", target_type: "First Response", target_duration: "1 hour", priority: "High", team: "All Teams" },
    { id: "SLA/002", name: "Standard Resolution", target_type: "Resolution", target_duration: "24 hours", priority: "Medium", team: "Support L1" },
    { id: "SLA/003", name: "VIP Support", target_type: "First Response", target_duration: "30 mins", priority: "All", team: "VIP Team" },
];

export default function SLAPage() {
    const { activeBranch, getEntityStorageKey } = useBranchContext();
    const companyId = activeBranch?.id || "default";
    const [slas, setSlas] = useState<SLA[]>(DEFAULT_SLAS);
    const [searchQuery, setSearchQuery] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<Omit<SLA, "id">>({
        name: "",
        target_type: "First Response",
        target_duration: "2 hours",
        priority: "High",
        team: "Support L1",
    });

    useEffect(() => {
        const key = getEntityStorageKey("helpdesk_sla");
        try {
            const raw = localStorage.getItem(key);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) setSlas(parsed);
            }
        } catch {}
        const email = typeof window !== "undefined" ? (localStorage.getItem("user_email") || "") : "";
        if (!activeBranch?.id && !email) return;
        fetch(`/api/industry-ops?domain=helpdesk_sla&company_id=${encodeURIComponent(activeBranch?.id || "")}&email=${encodeURIComponent(email)}`, { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
                if (d && Array.isArray(d.items) && d.items.length > 0) {
                    setSlas(d.items);
                    try { localStorage.setItem(key, JSON.stringify(d.items)); } catch {}
                }
            })
            .catch(() => {});
    }, [activeBranch?.id, getEntityStorageKey]);

    const persistSlas = (next: SLA[]) => {
        setSlas(next);
        try { localStorage.setItem(getEntityStorageKey("helpdesk_sla"), JSON.stringify(next)); } catch {}
        const email = typeof window !== "undefined" ? (localStorage.getItem("user_email") || "") : "";
        if (activeBranch?.id || email) {
            fetch("/api/industry-ops", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "save_collection", domain: "helpdesk_sla", company_id: activeBranch?.id || companyId, email, items: next }),
            }).catch(() => {});
        }
    };

    const openNew = () => {
        setEditingId(null);
        setForm({ name: "", target_type: "First Response", target_duration: "2 hours", priority: "High", team: "Support L1" });
        setModalOpen(true);
    };

    const openEdit = (sla: SLA) => {
        setEditingId(sla.id);
        setForm({ name: sla.name, target_type: sla.target_type, target_duration: sla.target_duration, priority: sla.priority, team: sla.team });
        setModalOpen(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        if (editingId) {
            persistSlas(slas.map((s) => (s.id === editingId ? { ...s, ...form, name: form.name.trim() } : s)));
        } else {
            const created: SLA = { id: `SLA/${String(slas.length + 1).padStart(3, "0")}`, ...form, name: form.name.trim() };
            persistSlas([created, ...slas]);
        }
        setModalOpen(false);
    };

    const filtered = slas.filter((s) =>
        !searchQuery.trim() ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.team.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-col h-screen bg-[#0F172A]">
            <StandardModuleHeader
                moduleName="Helpdesk"
                moduleIcon={<LifeBuoy size={20} />}
                menuItems={MENU_ITEMS}
                searchPlaceholder="Search policies..."
                onSearch={setSearchQuery}
            />

            <div className="flex-1 overflow-auto p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-200">SLA Policies</h2>
                            <p className="text-sm text-gray-400 mt-1">{filtered.length} active policies</p>
                        </div>
                    </div>
                    <button onClick={openNew} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2 cursor-pointer">
                        <Plus size={16} /> <Shield size={16} /> New Policy
                    </button>
                </div>

                <div className="bg-[#1E293B] rounded-lg border border-gray-700 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-[#0F172A] border-b border-gray-700">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Policy Name</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Target Type</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Target Duration</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Priority</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Team</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(sla => (
                                <tr key={sla.id} className="border-b border-gray-700 hover:bg-[#1E293B] transition-colors">
                                    <td className="px-4 py-3 font-medium text-white">{sla.name}</td>
                                    <td className="px-4 py-3 text-gray-300">{sla.target_type}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2 text-white">
                                            <Clock size={14} className="text-blue-400" />
                                            {sla.target_duration}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${sla.priority === 'High' ? 'bg-red-500/20 text-red-400' :
                                                sla.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                    'bg-blue-500/20 text-blue-400'
                                            }`}>
                                            {sla.priority}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-300">{sla.team}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <button type="button" onClick={() => openEdit(sla)} className="text-blue-400 hover:text-blue-300 text-sm inline-flex items-center gap-1 cursor-pointer">
                                                <Edit3 size={14} /> Edit
                                            </button>
                                            <button type="button" onClick={() => persistSlas(slas.filter((x) => x.id !== sla.id))} className="text-rose-400 hover:text-rose-300 text-sm inline-flex items-center gap-1 cursor-pointer">
                                                <Trash2 size={14} /> Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <form onSubmit={handleSave} className="bg-[#1E293B] border border-gray-700 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs text-white">
                        <div className="flex items-center justify-between border-b border-gray-700 pb-3">
                            <h3 className="text-base font-bold">{editingId ? "Edit SLA Policy" : "New SLA Policy"}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white cursor-pointer"><X size={18} /></button>
                        </div>
                        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Policy Name *" className="w-full bg-[#0F172A] border border-gray-700 rounded-xl px-3 py-2 text-white" />
                        <div className="grid grid-cols-2 gap-3">
                            <select value={form.target_type} onChange={(e) => setForm({ ...form, target_type: e.target.value })} className="bg-[#0F172A] border border-gray-700 rounded-xl px-3 py-2 text-white">
                                <option value="First Response">First Response</option>
                                <option value="Resolution">Resolution</option>
                            </select>
                            <input value={form.target_duration} onChange={(e) => setForm({ ...form, target_duration: e.target.value })} placeholder="Duration (e.g. 2 hours)" className="bg-[#0F172A] border border-gray-700 rounded-xl px-3 py-2 text-white" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="bg-[#0F172A] border border-gray-700 rounded-xl px-3 py-2 text-white">
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                                <option value="All">All</option>
                            </select>
                            <input value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} placeholder="Support Team" className="bg-[#0F172A] border border-gray-700 rounded-xl px-3 py-2 text-white" />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl bg-gray-800 cursor-pointer">Cancel</button>
                            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold cursor-pointer">Save Policy</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
