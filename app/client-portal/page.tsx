"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import AppHeader from "@/components/layout/AppHeader";
import { useBranchContext } from "@/lib/branchContext";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { Globe, Plus, Copy, ExternalLink, CheckCircle2, FileText, Briefcase } from "lucide-react";

function ClientPortalContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const { activeBranch } = useBranchContext();
  const companyId = activeBranch?.id || "";

  const [ownerEmail, setOwnerEmail] = useState("");
  const [links, setLinks] = useState<any[]>([]);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [toast, setToast] = useState("");

  // Public portal state
  const [portalData, setPortalData] = useState<{
    clientName: string;
    companyName: string;
    invoices: any[];
    projects: any[];
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const em = typeof window !== "undefined" ? localStorage.getItem("user_email") || "" : "";
    setOwnerEmail(em);
  }, []);

  const loadPublic = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/client-portal?token=${encodeURIComponent(token)}`, { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setPortalData({
          clientName: d.clientName || "Client",
          companyName: d.companyName || "Workspace",
          invoices: Array.isArray(d.invoices) ? d.invoices : [],
          projects: Array.isArray(d.projects) ? d.projects : [],
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const loadInternal = async () => {
    if (token || (!companyId && !ownerEmail)) return;
    const res = await fetch(
      `/api/client-portal?company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(ownerEmail)}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const d = await res.json();
      setLinks(Array.isArray(d.links) ? d.links : []);
    }
  };

  useEffect(() => {
    if (token) loadPublic();
    else loadInternal();
  }, [token, companyId, ownerEmail]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  if (token) {
    return (
      <div className="min-h-screen bg-[#070B16] text-white p-6 sm:p-10">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                {portalData?.companyName || "Client Self-Service Portal"}
              </div>
              <h1 className="text-2xl font-black mt-1">Welcome, {portalData?.clientName || "Valued Client"}</h1>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
              Verified Client Access
            </span>
          </div>

          {toast && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
              ✓ {toast}
            </div>
          )}

          {loading ? (
            <TableSkeleton rows={4} cols={3} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 space-y-4">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <FileText size={16} className="text-emerald-400" /> Invoices ({portalData?.invoices.length || 0})
                </h2>
                <div className="space-y-2.5 text-xs">
                  {(portalData?.invoices || []).length === 0 ? (
                    <p className="text-gray-500 py-4">No invoices found for your account.</p>
                  ) : (
                    (portalData?.invoices || []).map((inv) => (
                      <div key={inv.id} className="p-3.5 rounded-xl bg-[#0B101E] border border-gray-800 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-white">{inv.name || inv.id}</div>
                          <div className="text-gray-400">{inv.date || ""} • Status: {inv.status || "Pending"}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-400">${(Number(inv.amount ?? inv.amount_total) || 0).toLocaleString()}</span>
                          {String(inv.status || "").toLowerCase() !== "paid" && (
                            <button
                              onClick={async () => {
                                const ref = window.prompt("Enter payment transaction / wire reference:", `TXN-${Date.now().toString().slice(-5)}`);
                                if (!ref) return;
                                const res = await fetch("/api/client-portal", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ action: "confirm_payment_ref", token, invoiceId: inv.id, reference: ref }),
                                });
                                if (res.ok) {
                                  showToast(`Recorded payment reference ${ref} for ${inv.id}!`);
                                  loadPublic();
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                            >
                              Confirm Payment
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 space-y-4">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <Briefcase size={16} className="text-purple-400" /> Active Deliverables ({portalData?.projects.length || 0})
                </h2>
                <div className="space-y-2.5 text-xs">
                  {(portalData?.projects || []).length === 0 ? (
                    <p className="text-gray-500 py-4">No project milestones shared yet.</p>
                  ) : (
                    (portalData?.projects || []).map((t) => (
                      <div key={t.id} className="p-3.5 rounded-xl bg-[#0B101E] border border-gray-800 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-white">{t.title}</div>
                          <div className="text-gray-400">{t.project || "Engagement"} • Due {t.deadline || "TBD"}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 uppercase font-bold text-[10px]">
                          {t.status || "active"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B101E] text-white flex flex-col">
      <AppHeader title="Client Self-Service Portal" />
      <div className="flex-1 max-w-5xl w-full mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Globe className="text-cyan-400" size={22} /> White-Label Client Self-Service Portals
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Generate secure token links so your clients can view their invoices, confirm payment references, and track project milestones.
          </p>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            ✓ {toast}
          </div>
        )}

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!clientName.trim()) return;
            const res = await fetch("/api/client-portal", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "create_link",
                company_id: companyId,
                email: ownerEmail,
                clientName: clientName.trim(),
                clientEmail: clientEmail.trim(),
                companyName: activeBranch?.name || "BERAXIS Workspace",
              }),
            });
            if (res.ok) {
              const d = await res.json();
              if (Array.isArray(d.links)) setLinks(d.links);
              setClientName("");
              setClientEmail("");
              showToast("Generated Client Self-Service Portal link!");
            }
          }}
          className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
        >
          <input
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client / Customer Name *"
            className="bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2.5 text-white"
          />
          <input
            type="email"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="Client Email (optional)"
            className="bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2.5 text-white"
          />
          <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl px-4 py-2.5 font-bold flex items-center justify-center gap-1.5 cursor-pointer">
            <Plus size={15} /> Generate Client Portal Link
          </button>
        </form>

        <div className="bg-[#141A28] border border-gray-800 rounded-2xl divide-y divide-gray-800 text-xs">
          {links.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No client portal links generated yet.</div>
          ) : (
            links.map((lk) => {
              const url = `${typeof window !== "undefined" ? window.location.origin : "https://www.beraxis.online"}/client-portal?token=${lk.token}`;
              return (
                <div key={lk.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-white flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400" /> {lk.clientName}
                    </div>
                    <div className="text-gray-400 font-mono text-[11px] mt-0.5">{url}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(url);
                        showToast("Copied client portal link!");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Copy size={13} /> Copy
                    </button>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 font-bold flex items-center gap-1"
                    >
                      <ExternalLink size={13} /> Open Portal
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default function ClientPortalPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070B16] text-white flex items-center justify-center">Loading portal...</div>}>
      <ClientPortalContent />
    </Suspense>
  );
}
