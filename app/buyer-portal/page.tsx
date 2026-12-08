"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  PhoneCall,
  FileText,
  AlertTriangle,
  Headphones,
  CheckCircle2,
  Clock,
  Lock,
  ExternalLink,
  Plus,
  Copy,
  Sparkles,
} from "lucide-react";
import { useBranchContext } from "@/lib/branchContext";

function BuyerPortalInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const { activeBranch } = useBranchContext();

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // External Buyer Token View State
  const [extData, setExtData] = useState<any>(null);
  const [disputeModalCall, setDisputeModalCall] = useState<any>(null);
  const [disputeReason, setDisputeReason] = useState("Caller did not meet age/coverage criteria");
  const [disputeEvidence, setDisputeEvidence] = useState("");

  // Internal Center Admin Buyer Management State (when accessed without ?token=)
  const [buyers, setBuyers] = useState<any[]>([]);
  const [calls, setCalls] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [adminTab, setAdminTab] = useState<"buyers" | "deliveries" | "invoices">("buyers");
  const [buyerForm, setBuyerForm] = useState({
    name: "Premier Senior Life Partners",
    contactEmail: "intake@premiersenior.io",
    vertical: "Insurance (Final Expense / ACA)",
    billingModel: "CPL",
    payoutRate: 55,
    bufferSeconds: 90,
    dailyCap: 40,
    didNumber: "+1-888-555-0194",
    operatingHours: "09:00-20:00 EST",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  const loadPortal = useCallback(async () => {
    setLoading(true);
    try {
      if (token) {
        const res = await fetch(`/api/buyer-portal?token=${encodeURIComponent(token)}`, { cache: "no-store" });
        const d = await res.json();
        setExtData(d);
      } else {
        const companyId = activeBranch?.id || "CMP-001";
        let email = "";
        try {
          email = JSON.parse(localStorage.getItem("user") || "{}").email || "";
        } catch {}
        const res = await fetch(
          `/api/buyer-portal?company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(email)}`,
          { cache: "no-store" }
        );
        const d = await res.json();
        if (d.success) {
          setBuyers(Array.isArray(d.buyers) ? d.buyers : []);
          setCalls(Array.isArray(d.deliveredCalls) ? d.deliveredCalls : []);
          setInvoices(Array.isArray(d.invoices) ? d.invoices : []);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [token, activeBranch?.id]);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  // ── EXTERNAL WHITE-LABELED BUYER PORTAL VIEW (?token=bpt_...) ──
  if (token) {
    if (loading) {
      return (
        <div className="min-h-screen bg-[#070A12] text-white flex items-center justify-center text-sm">
          Loading Buyer Portal...
        </div>
      );
    }
    if (!extData?.success) {
      return (
        <div className="min-h-screen bg-[#070A12] text-white flex items-center justify-center p-6">
          <div className="bg-[#111726] border border-rose-500/30 rounded-2xl p-8 max-w-md text-center space-y-2">
            <Lock className="mx-auto text-rose-400" size={28} />
            <h2 className="text-lg font-bold">Isolated Buyer Portal Access Required</h2>
            <p className="text-xs text-gray-400">{extData?.error || "Invalid or expired Buyer Portal link."}</p>
          </div>
        </div>
      );
    }

    const buyer = extData.buyer;
    const myCalls: any[] = extData.deliveredCalls || [];
    const myInvoices: any[] = extData.invoices || [];

    return (
      <div className="min-h-screen bg-[#070A12] text-white p-6">
        {toast && (
          <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl">
            {toast}
          </div>
        )}

        <div className="max-w-6xl mx-auto space-y-6">
          {/* White-Labeled Host Call Center Header */}
          <div className="bg-[#111726] border border-purple-500/30 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300">
                {extData.hostCenterName} · Verified Buyer Portal
              </span>
              <h1 className="text-2xl font-black text-white mt-2">{buyer.name}</h1>
              <p className="text-xs text-gray-400 mt-0.5">
                Agreement: <strong className="text-white">{buyer.agreementVersion}</strong> ({buyer.billingModel} ·{" "}
                Buffer: {buyer.bufferSeconds}s · DID: {buyer.didNumber} · Cap: {buyer.dailyCap}/day)
              </p>
            </div>
            <div className="text-right text-xs text-emerald-300 font-semibold flex items-center gap-1.5">
              <ShieldCheck size={16} /> Isolated Buyer Scope (Own Deliveries &amp; Invoices Only)
            </div>
          </div>

          {/* Buyer KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#111726] border border-gray-800 rounded-2xl p-4">
              <span className="text-[10px] uppercase text-gray-400 font-bold">Total Delivered Calls</span>
              <div className="text-2xl font-black text-white mt-1">{myCalls.length}</div>
              <p className="text-[10px] text-gray-500">Includes billable &amp; non-billable</p>
            </div>
            <div className="bg-[#111726] border border-gray-800 rounded-2xl p-4">
              <span className="text-[10px] uppercase text-gray-400 font-bold">Buffer Passed (&ge;{buyer.bufferSeconds}s)</span>
              <div className="text-2xl font-black text-cyan-300 mt-1">
                {myCalls.filter((c) => c.bufferPassed).length}
              </div>
            </div>
            <div className="bg-[#111726] border border-gray-800 rounded-2xl p-4">
              <span className="text-[10px] uppercase text-gray-400 font-bold">Approved Billable</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                {myCalls.filter((c) => c.billableApproved && !c.scrubbed).length}
              </div>
            </div>
            <div className="bg-[#111726] border border-gray-800 rounded-2xl p-4">
              <span className="text-[10px] uppercase text-gray-400 font-bold">Published Invoices Due</span>
              <div className="text-2xl font-black text-amber-300 mt-1">
                ${myInvoices.reduce((s, i) => s + Number(i.balanceDue || 0), 0).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Delivered Calls Table with Dispute & Time-Limited No-Download Recording */}
          <div className="bg-[#111726] border border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
              <h2 className="text-sm font-bold">Delivered Call Records (Billable &amp; Non-Billable)</h2>
              <span className="text-[11px] text-gray-400">Scrubs apply only after Center Admin verification</span>
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-[#0B0F1A] text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Call ID &amp; Lead</th>
                  <th className="px-4 py-3">DID &amp; Connected</th>
                  <th className="px-4 py-3">Buffer / Billable</th>
                  <th className="px-4 py-3">Dispute / Scrub Status</th>
                  <th className="px-4 py-3 text-right">Buyer Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {myCalls.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{c.leadName} ({c.maskedPhone})</div>
                      <div className="text-[10px] text-gray-400 font-mono">{c.id} · {c.agreementVersion}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{c.didUsed}</div>
                      <div className="text-[11px] font-bold text-cyan-300">{c.connectedSeconds}s connected</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        c.scrubbed
                          ? "bg-rose-500/20 text-rose-300"
                          : c.billableApproved
                          ? "bg-emerald-500/20 text-emerald-300"
                          : c.bufferPassed
                          ? "bg-cyan-500/20 text-cyan-300"
                          : "bg-gray-800 text-gray-400"
                      }`}>
                        {c.scrubbed
                          ? "Scrub Approved ($0)"
                          : c.billableApproved
                          ? `Billable ($${c.payoutAmount})`
                          : c.bufferPassed
                          ? "Buffer Passed (Pending)"
                          : "Below Buffer ($0)"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-300">{c.disputeStatus.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {c.disputeStatus === "none" && !c.scrubbed && (
                        <button
                          onClick={() => setDisputeModalCall(c)}
                          className="px-2.5 py-1 rounded-lg bg-amber-600/20 border border-amber-500/40 text-amber-300 font-bold cursor-pointer"
                        >
                          Submit Dispute
                        </button>
                      )}
                      {c.recordingPlaybackAvailable ? (
                        <div className="inline-flex flex-col items-end gap-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600/20 text-emerald-300 font-bold text-[10px]">
                            <Headphones size={11} /> Stream Active (No Download)
                          </span>
                          <audio
                            controls
                            controlsList="nodownload noplaybackrate"
                            onContextMenu={(e) => e.preventDefault()}
                            className="h-7 w-44"
                            src={(c as any).recordingUrl || `data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=`}
                          />
                        </div>
                      ) : (
                        <button
                          onClick={async () => {
                            await fetch("/api/buyer-portal", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ token, action: "buyer_request_recording", callId: c.id }),
                            });
                            showToast("Requested time-limited audio playback approval!");
                            loadPortal();
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 cursor-pointer"
                        >
                          {c.recordingRequested ? "Audio Requested" : "Request Audio"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Published Invoices */}
          <div className="bg-[#111726] border border-gray-800 rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold">Published Buyer Invoices &amp; Aging</h2>
            {myInvoices.length === 0 ? (
              <p className="text-xs text-gray-400">No published invoices yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {myInvoices.map((inv) => (
                  <div key={inv.id} className="bg-[#0B0F1A] border border-gray-800 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <div className="font-mono font-bold text-purple-300">{inv.invoiceNumber} ({inv.agreementVersion})</div>
                      <div className="text-gray-400 mt-0.5">
                        Billable: {inv.billableCallsCount} · Scrubbed: {inv.scrubbedCallsCount} · Credits: -${inv.creditsApplied}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-black text-emerald-400">${inv.netAmount.toLocaleString()}</div>
                      <div className="text-[10px] text-amber-300 uppercase font-bold">Balance: ${inv.balanceDue.toLocaleString()} ({inv.status})</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dispute Evidence Modal */}
        {disputeModalCall && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/buyer-portal", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    token,
                    action: "buyer_submit_feedback",
                    feedbackType: "dispute",
                    callId: disputeModalCall.id,
                    reason: disputeReason,
                    evidence: disputeEvidence,
                  }),
                });
                const d = await res.json();
                if (d.success) {
                  setDisputeModalCall(null);
                  setDisputeEvidence("");
                  showToast("Dispute & evidence submitted for Center Admin review!");
                  loadPortal();
                } else {
                  alert(d.error || "Evidence is required");
                }
              }}
              className="bg-[#111726] border border-gray-700 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs"
            >
              <h3 className="text-base font-bold">Submit Call Dispute ({disputeModalCall.id})</h3>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Dispute Reason</label>
                <input
                  required
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full bg-[#070A12] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Supporting Evidence / Timestamp Notes *</label>
                <textarea
                  required
                  rows={3}
                  value={disputeEvidence}
                  onChange={(e) => setDisputeEvidence(e.target.value)}
                  placeholder="e.g. Timestamp 01:15 customer stated already insured with active carrier..."
                  className="w-full bg-[#070A12] border border-gray-700 rounded-xl p-3 text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setDisputeModalCall(null)} className="px-4 py-2 rounded-xl bg-gray-800">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold cursor-pointer">Submit Dispute</button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // ── INTERNAL CALL CENTER ADMIN BUYER & PORTAL MANAGEMENT VIEW (/buyer-portal) ──
  const postAdmin = async (payload: Record<string, any>) => {
    const companyId = activeBranch?.id || "CMP-001";
    let email = "";
    try { email = JSON.parse(localStorage.getItem("user") || "{}").email || ""; } catch {}
    const res = await fetch("/api/buyer-portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company_id: companyId,
        email,
        hostCenterName: activeBranch?.name || "Beraxis BPO Desk",
        ...payload,
      }),
    });
    const d = await res.json();
    if (d.success) await loadPortal();
    return d;
  };

  return (
    <div className="min-h-screen bg-[#0B101E] text-white p-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl flex items-center gap-2">
          <Sparkles size={14} /> {toast}
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#141A28] border border-gray-800 rounded-2xl p-5">
          <div>
            <h1 className="text-xl font-black text-white">
              Buyer Management, Versioned IO/SLA Agreements &amp; White-Label Buyer Portals
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Onboard external Buyers for {activeBranch?.name || "your Call Center"}, enforce caps &amp; buffer seconds, approve scrubs, and publish CPL/CPA invoices.
            </p>
          </div>
          <Link href="/call-center" className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold">
            ← Back to Call Center Floor
          </Link>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-[#141A28] border border-gray-800 gap-1 text-xs font-bold">
          <button onClick={() => setAdminTab("buyers")} className={`px-4 py-2 rounded-xl cursor-pointer ${adminTab === "buyers" ? "bg-purple-600 text-white" : "text-gray-400"}`}>
            Buyers &amp; IO/SLAs ({buyers.length})
          </button>
          <button onClick={() => setAdminTab("deliveries")} className={`px-4 py-2 rounded-xl cursor-pointer ${adminTab === "deliveries" ? "bg-purple-600 text-white" : "text-gray-400"}`}>
            Delivered Calls, Buffer &amp; Scrub Disputes ({calls.length})
          </button>
          <button onClick={() => setAdminTab("invoices")} className={`px-4 py-2 rounded-xl cursor-pointer ${adminTab === "invoices" ? "bg-purple-600 text-white" : "text-gray-400"}`}>
            Buyer Invoices &amp; Aging ({invoices.length})
          </button>
        </div>

        {adminTab === "buyers" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const d = await postAdmin({ action: "save_buyer", ...buyerForm });
                if (d.success) showToast(`Onboarded Buyer "${d.buyer.name}" (${d.buyer.agreementVersion}) & minted isolated Portal link!`);
              }}
              className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs"
            >
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Buyer Organization *</label>
                <input required value={buyerForm.name} onChange={(e) => setBuyerForm({ ...buyerForm, name: e.target.value })} className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Billing Model</label>
                <select value={buyerForm.billingModel} onChange={(e) => setBuyerForm({ ...buyerForm, billingModel: e.target.value })} className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white">
                  <option value="CPL">CPL (Per Buffer-Passed Call)</option>
                  <option value="CPA">CPA (Per Closed Policy/Sale)</option>
                  <option value="RevShare">Revenue Share %</option>
                  <option value="Hybrid">Hybrid Base + CPA</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Payout ($) &amp; Buffer (s)</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" value={buyerForm.payoutRate} onChange={(e) => setBuyerForm({ ...buyerForm, payoutRate: Number(e.target.value) })} className="bg-[#0B101E] border border-gray-700 rounded-xl px-2.5 py-2 text-white" />
                  <input type="number" value={buyerForm.bufferSeconds} onChange={(e) => setBuyerForm({ ...buyerForm, bufferSeconds: Number(e.target.value) })} className="bg-[#0B101E] border border-gray-700 rounded-xl px-2.5 py-2 text-white" />
                </div>
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
                + Onboard Buyer &amp; Mint Portal
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {buyers.map((b) => {
                const portalHref = `/buyer-portal?token=${b.portalToken}`;
                return (
                  <div key={b.id} className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-purple-300 font-bold">{b.id} · {b.agreementVersion} · {b.billingModel}</span>
                      <span className="text-emerald-400 font-bold">
                        {b._commercialRatesMasked ? "Rate Restricted" : `$${b.payoutRate} / ${b.bufferSeconds}s buffer`}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white">{b.name}</h3>
                    <p className="text-gray-400">DID: <strong className="text-white">{b.didNumber}</strong> · Cap: {b.dailyCap}/day · Hours: {b.operatingHours}</p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-800">
                      <Link href={portalHref} target="_blank" className="px-3 py-1.5 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-300 font-bold inline-flex items-center gap-1">
                        <ExternalLink size={12} /> Open Buyer Portal
                      </Link>
                      <button
                        onClick={async () => {
                          await postAdmin({ action: "deliver_call", buyerId: b.id, leadName: "Verified Transfer Caller", phone: `+1555${Math.floor(100000 + Math.random() * 899999)}`, connectedSeconds: b.bufferSeconds + 35 });
                          showToast(`Logged buffer-passed transfer to ${b.name}!`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer"
                      >
                        + Test Buffer-Passed Call
                      </button>
                      <button
                        onClick={async () => {
                          await postAdmin({ action: "generate_buyer_invoice", buyerId: b.id });
                          setAdminTab("invoices");
                          showToast(`Generated draft invoice for ${b.name} (ready for Admin approval)!`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                      >
                        Draft Invoice
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {adminTab === "deliveries" && (
          <div className="space-y-2 text-xs">
            {calls.map((c) => (
              <div key={c.id} className="bg-[#141A28] border border-gray-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-white">{c.leadName}</span> ({c.maskedPhone}) → <strong className="text-purple-300">{c.buyerName}</strong> · {c.connectedSeconds}s (Buffer {c.bufferRequiredSeconds}s)
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    Dispute: <strong className="text-amber-300">{c.disputeStatus}</strong> {c.disputeReason ? `— "${c.disputeReason}"` : ""}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {c.disputeStatus === "disputed_pending" && (
                    <>
                      <button
                        onClick={async () => {
                          await postAdmin({ action: "resolve_dispute_or_recording", callId: c.id, decision: "approve_scrub" });
                          showToast("Admin approved scrub — call excluded from billable invoice!");
                        }}
                        className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                      >
                        Approve Scrub
                      </button>
                      <button
                        onClick={async () => {
                          await postAdmin({ action: "resolve_dispute_or_recording", callId: c.id, decision: "reject_dispute" });
                          showToast("Rejected dispute — call remains billable!");
                        }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        Reject Dispute
                      </button>
                    </>
                  )}
                  {c.recordingRequested && !c.recordingApprovedUntil && (
                    <button
                      onClick={async () => {
                        await postAdmin({ action: "resolve_dispute_or_recording", callId: c.id, approveRecording: true, hoursValid: 24 });
                        showToast("Granted 24-hour stream-only audio playback to Buyer!");
                      }}
                      className="px-3 py-1 rounded-lg bg-cyan-600 text-white font-bold cursor-pointer"
                    >
                      Approve 24h Audio Stream
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {adminTab === "invoices" && (
          <div className="space-y-3 text-xs">
            {invoices.map((inv) => (
              <div key={inv.id} className="bg-[#141A28] border border-gray-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono font-bold text-purple-300">{inv.invoiceNumber}</span> · {inv.buyerName} ({inv.agreementVersion})
                  <div className="text-gray-400 mt-0.5">
                    Delivered: {inv.deliveredCallsCount} · Buffer Passed: {inv.bufferPassedCount} · Billable: {inv.billableCallsCount} · Scrubbed: {inv.scrubbedCallsCount}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-black text-emerald-400 text-sm">${inv.netAmount.toLocaleString()}</div>
                    <div className="text-[10px] text-amber-300 uppercase font-bold">Due: ${inv.balanceDue.toLocaleString()} ({inv.status})</div>
                  </div>
                  {inv.status === "draft" && (
                    <button
                      onClick={async () => {
                        await postAdmin({ action: "publish_buyer_invoice", invoiceId: inv.id });
                        showToast("Admin approved & published invoice to Buyer Portal + Accounting AR!");
                      }}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-bold cursor-pointer"
                    >
                      Admin Approve &amp; Publish
                    </button>
                  )}
                  {(inv.status === "published" || inv.status === "partially_paid") && (
                    <button
                      onClick={async () => {
                        await postAdmin({ action: "record_buyer_payment", invoiceId: inv.id, amount: inv.balanceDue });
                        showToast("Recorded buyer payment & settled Accounting AR!");
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      Record Payment
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BuyerPortalPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070A12] text-white flex items-center justify-center">Loading...</div>}>
      <BuyerPortalInner />
    </Suspense>
  );
}
