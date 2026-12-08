"use client";

import { useEffect, useState } from "react";
import AppHeader from "@/components/layout/AppHeader";
import { useBranchContext } from "@/lib/branchContext";
import { UserCheck, DollarSign, Calendar, Clock, Download, Send, CheckCircle2 } from "lucide-react";

export default function EmployeeSelfServicePage() {
  const { activeBranch } = useBranchContext();
  const companyId = activeBranch?.id || "";
  const [ownerEmail, setOwnerEmail] = useState("");
  const [userName, setUserName] = useState("Employee");
  const [payslips, setPayslips] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [toast, setToast] = useState("");

  // Leave request form
  const [leaveType, setLeaveType] = useState("Annual Leave");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      const em = localStorage.getItem("user_email") || u.email || "";
      setOwnerEmail(em);
      setUserName(u.name || em.split("@")[0] || "Employee");
    } catch {}
  }, []);

  const loadEss = async () => {
    if (!companyId && !ownerEmail) return;
    const qs = `company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(ownerEmail)}&viewer_email=${encodeURIComponent(ownerEmail)}`;
    const [payRes, hrRes, attRes] = await Promise.all([
      fetch(`/api/payroll?${qs}`, { cache: "no-store" }).catch(() => null),
      fetch(`/api/hr?${qs}`, { cache: "no-store" }).catch(() => null),
      fetch(`/api/attendances?${qs}`, { cache: "no-store" }).catch(() => null),
    ]);
    if (payRes?.ok) {
      const d = await payRes.json();
      setPayslips(Array.isArray(d.payslips) ? d.payslips : []);
    }
    if (hrRes?.ok) {
      const d = await hrRes.json();
      setLeaves(Array.isArray(d.leaves) ? d.leaves : []);
    }
    if (attRes?.ok) {
      const d = await attRes.json();
      setLogs(Array.isArray(d.logs) ? d.logs : []);
    }
  };

  useEffect(() => {
    loadEss();
  }, [companyId, ownerEmail]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  const handleRequestLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "request_leave",
        company_id: companyId,
        email: ownerEmail,
        employeeName: userName,
        employeeEmail: ownerEmail,
        leaveType,
        startDate,
        endDate,
        reason: reason.trim() || "Personal",
      }),
    });
    if (res.ok) {
      setReason("");
      showToast("Submitted leave request to HR & Manager!");
      loadEss();
    }
  };

  const handleQuickClockIn = async () => {
    const res = await fetch("/api/attendances", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "sync_punches",
        company_id: companyId,
        email: ownerEmail,
        punches: [
          {
            empCode: ownerEmail,
            employeeName: userName,
            employeeEmail: ownerEmail,
            officeName: activeBranch?.name || "Main Center",
            punchInIso: new Date().toISOString(),
            source: "kiosk",
          },
        ],
      }),
    });
    if (res.ok) {
      showToast("Clocked in for today's shift!");
      loadEss();
    }
  };

  return (
    <div className="min-h-screen bg-[#0B101E] text-white flex flex-col">
      <AppHeader title="Employee Self-Service (ESS)" />
      <div className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">
              <UserCheck className="text-emerald-400" size={22} /> Employee Self-Service Portal
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Signed in as <strong className="text-white">{userName}</strong> ({ownerEmail || "Staff"}) • {activeBranch?.name || "Workspace"}
            </p>
          </div>
          <button
            onClick={handleQuickClockIn}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Clock size={15} /> Quick Clock-In
          </button>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            ✓ {toast}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Payslips */}
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <DollarSign size={16} className="text-emerald-400" /> My Payslips ({payslips.length})
            </h2>
            <div className="space-y-2 text-xs max-h-72 overflow-y-auto">
              {payslips.length === 0 ? (
                <p className="text-gray-500 py-4">No published payslips yet.</p>
              ) : payslips.map((ps) => (
                <div key={ps.id} className="p-3 rounded-xl bg-[#0B101E] border border-gray-800 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-white">{ps.period || ps.id}</div>
                    <div className="text-gray-400">{ps.currency || "PKR"} {(Number(ps.netSalary ?? ps.net_pay) || 0).toLocaleString()}</div>
                  </div>
                  <button
                    onClick={() => {
                      const html = `<html><body style="font-family:sans-serif;padding:24px;"><h2>Payslip: ${ps.period || ps.id}</h2><p>Employee: ${ps.employeeName || userName}</p><p>Net: ${ps.netSalary ?? ps.net_pay}</p></body></html>`;
                      const blob = new Blob([html], { type: "text/html" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `payslip_${ps.id}.html`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-300 cursor-pointer"
                    title="Download Payslip"
                  >
                    <Download size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Request Leave */}
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Calendar size={16} className="text-purple-400" /> Request Time Off ({leaves.length})
            </h2>
            <form onSubmit={handleRequestLeave} className="space-y-2.5 text-xs">
              <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white">
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-[#0B101E] border border-gray-700 rounded-xl px-2.5 py-2 text-white" />
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-[#0B101E] border border-gray-700 rounded-xl px-2.5 py-2 text-white" />
              </div>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)" className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white" />
              <button type="submit" className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                <Send size={13} /> Submit Leave Request
              </button>
            </form>
          </div>

          {/* Recent Attendance */}
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <CheckCircle2 size={16} className="text-cyan-400" /> My Attendance Logs ({logs.length})
            </h2>
            <div className="space-y-2 text-xs max-h-72 overflow-y-auto">
              {logs.length === 0 ? (
                <p className="text-gray-500 py-4">No attendance logs recorded yet.</p>
              ) : logs.slice(0, 12).map((l) => (
                <div key={l.id} className="p-3 rounded-xl bg-[#0B101E] border border-gray-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">{l.attributedShiftDate || (l.punchInIso || "").slice(0, 10)}</div>
                    <div className="text-gray-400">{l.shiftName || "Shift"}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 uppercase text-[10px] font-bold">
                    {l.status || "present"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
