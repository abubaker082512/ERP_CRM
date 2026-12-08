"use client";

import { useEffect, useState, useCallback } from "react";
import StandardModuleHeader from "@/components/shared/StandardModuleHeader";
import { useBranchContext } from "@/lib/branchContext";
import {
  UserCheck,
  Clock,
  Cpu,
  RefreshCw,
  CheckCircle2,
  Plus,
  Lock,
  Sparkles,
  Upload,
  Calendar,
  X,
} from "lucide-react";

const MENU_ITEMS = [
  { name: "Attendance & Shifts", href: "/attendances" },
  { name: "HRMS & Probation", href: "/employees" },
  { name: "Payroll Handoff", href: "/payroll" },
  { name: "Timesheets", href: "/timesheets" },
];

export default function AttendancePage() {
  const { activeBranch } = useBranchContext();
  const [activeTab, setActiveTab] = useState<"register" | "shifts" | "corrections" | "cycles" | "hardware">("register");
  const [logs, setLogs] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [devices, setDevices] = useState<any[]>([]);
  const [corrections, setCorrections] = useState<any[]>([]);
  const [closedCycles, setClosedCycles] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [syncing, setSyncing] = useState(false);

  // ZKTeco / Punch Sync Modal
  const [isPunchModalOpen, setIsPunchModalOpen] = useState(false);
  const [punchForm, setPunchForm] = useState({
    biometricId: "ZK-1001",
    employeeName: "Zainab Tariq",
    shiftName: "Night Shift (20:00-05:00)",
    punchInIso: new Date().toISOString().slice(0, 16),
    punchOutIso: new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 16),
  });

  // Cycle Close Form (Configurable 26th-25th or 1st-30th)
  const [cycleStart, setCycleStart] = useState("2026-10-26");
  const [cycleEnd, setCycleEnd] = useState("2026-11-25");
  const [scheduledDays, setScheduledDays] = useState(26);

  // Correction Form
  const [corrForm, setCorrForm] = useState({
    empCode: "BRX-EMP-0001",
    employeeName: "Zainab Tariq",
    attributedShiftDate: new Date().toISOString().slice(0, 10),
    requestedPunchIn: "20:05",
    requestedPunchOut: "05:00",
    reason: "Missed ZKTeco thumb scan at floor turnstile",
  });

  // Hardware Form
  const [devForm, setDevForm] = useState({
    name: "ZKTeco SpeedFace-V5L — Floor 2",
    ipAddress: "192.168.1.205",
    port: 4370,
    location: "Main Call Center Gate",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  };

  const getAuth = useCallback(() => {
    const companyId = activeBranch?.id || "CMP-001";
    let email = "";
    try {
      email = JSON.parse(localStorage.getItem("user") || "{}").email || "";
    } catch {}
    return { companyId, email };
  }, [activeBranch?.id]);

  const loadData = useCallback(async () => {
    const { companyId, email } = getAuth();
    try {
      const res = await fetch(
        `/api/attendances?company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(email)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const d = await res.json();
        setLogs(Array.isArray(d.logs) ? d.logs : []);
        setShifts(Array.isArray(d.shifts) ? d.shifts : []);
        setDevices(Array.isArray(d.devices) ? d.devices : []);
        setCorrections(Array.isArray(d.corrections) ? d.corrections : []);
        setClosedCycles(Array.isArray(d.closedCycles) ? d.closedCycles : []);
      }
    } catch {}
  }, [getAuth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const postAtt = async (payload: Record<string, any>) => {
    const { companyId, email } = getAuth();
    const res = await fetch("/api/attendances", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company_id: companyId, email, ...payload }),
    });
    const d = await res.json().catch(() => ({}));
    if (d.success) {
      if (Array.isArray(d.logs)) setLogs(d.logs);
      if (Array.isArray(d.corrections)) setCorrections(d.corrections);
      if (Array.isArray(d.shifts)) setShifts(d.shifts);
      if (Array.isArray(d.devices)) setDevices(d.devices);
      if (Array.isArray(d.closedCycles)) setClosedCycles(d.closedCycles);
      await loadData();
    }
    return d;
  };

  const handleSampleBiometricSync = async () => {
    setSyncing(true);
    try {
      const d = await postAtt({
        action: "sync_punches",
        punches: [
          {
            biometricId: "ZK-1001",
            employeeName: "Zainab Tariq",
            shiftName: "Night Shift (20:00-05:00)",
            punchInIso: "2026-11-24T20:10:00.000Z", // Within 15m grace -> present!
            punchOutIso: "2026-11-25T05:30:00.000Z", // +0.33h extra logged, no auto OT!
            source: "zkteco_sync",
          },
          {
            biometricId: "ZK-1002",
            employeeName: "Hamza Siddiqui",
            shiftName: "Night Shift (20:00-05:00)",
            punchInIso: "2026-11-25T00:15:00.000Z", // After midnight -> attributed to 2026-11-24 overnight shift start!
            punchOutIso: "2026-11-25T05:05:00.000Z",
            source: "zkteco_sync",
          },
        ],
      });
      showToast(`Synchronized ${d.syncedCount || 0} ZKTeco punch timestamps (15m grace + overnight shift attribution applied)!`);
    } finally {
      setSyncing(false);
    }
  };

  const filteredLogs = logs.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      String(l.employeeName || "").toLowerCase().includes(q) ||
      String(l.empCode || "").toLowerCase().includes(q) ||
      String(l.biometricId || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#0B101E] text-white">
      {toast && (
        <div className="fixed top-16 right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl flex items-center gap-2">
          <Sparkles size={14} /> {toast}
        </div>
      )}

      <StandardModuleHeader
        moduleName="Biometric & Shift Attendance"
        moduleIcon={<UserCheck size={20} />}
        menuItems={MENU_ITEMS}
        searchPlaceholder="Search ZKTeco ID, Emp Code, or staff name..."
        onSearch={setSearch}
        onNewClick={() => setIsPunchModalOpen(true)}
        newButtonLabel="+ Log / Import Punch"
      />

      <div className="flex-1 p-5 sm:p-6 max-w-7xl mx-auto w-full space-y-6">
        {/* Top ZKTeco & Cycle Banner */}
        <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              ZKTeco Biometric Sync, Shift Rules (15m Grace &amp; Overnight) &amp; Cycle Lock
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Synchronizes device punch timestamps only (no fingerprint templates). Overnight shifts attribute post-midnight punches to shift start date.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleSampleBiometricSync}
              disabled={syncing}
              className="px-4 py-2 rounded-xl bg-cyan-600/20 hover:bg-cyan-600 border border-cyan-500/40 text-cyan-300 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
            >
              <RefreshCw size={14} className={syncing ? "animate-spin" : ""} /> Sync ZKTeco Punches
            </button>
            <button
              onClick={() => setIsPunchModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Upload size={14} /> Manual / CSV Fallback
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase text-gray-400">Synchronized Punches</span>
            <div className="text-2xl font-black text-emerald-400 mt-1">{logs.length}</div>
            <p className="text-[11px] text-gray-400">Deduplicated timestamps</p>
          </div>
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase text-gray-400">Late (&gt;15m Grace)</span>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {logs.filter((l) => l.status === "late").length}
            </div>
            <p className="text-[11px] text-gray-400">Half-day: {logs.filter((l) => l.status === "half_day").length}</p>
          </div>
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase text-gray-400">Pending Corrections</span>
            <div className="text-2xl font-black text-cyan-300 mt-1">
              {corrections.filter((c) => c.status === "pending_hr").length}
            </div>
            <p className="text-[11px] text-gray-400">Employee Req → HR Approval</p>
          </div>
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase text-gray-400">Closed Payroll Cycles</span>
            <div className="text-2xl font-black text-purple-400 mt-1">{closedCycles.length}</div>
            <p className="text-[11px] text-gray-400">26th–25th / Custom Lock</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="inline-flex flex-wrap p-1 rounded-2xl bg-[#141A28] border border-gray-800 gap-1 text-xs font-bold">
          {(
            [
              { id: "register", label: `Punch Register (${logs.length})` },
              { id: "shifts", label: `Shift Rules & Grace (${shifts.length})` },
              { id: "corrections", label: `HR Corrections (${corrections.length})` },
              { id: "cycles", label: `26th–25th Cycle Lock & Payroll Handoff (${closedCycles.length})` },
              { id: "hardware", label: `ZKTeco Terminals (${devices.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl cursor-pointer transition ${
                activeTab === t.id ? "bg-orange-600 text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: PUNCH REGISTER */}
        {activeTab === "register" && (
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#0B101E] border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">Employee &amp; ZKTeco ID</th>
                  <th className="px-4 py-3">Shift &amp; Attributed Date</th>
                  <th className="px-4 py-3">Punch In / Out (UTC)</th>
                  <th className="px-4 py-3">Hours &amp; Extra Logged</th>
                  <th className="px-4 py-3">Rule Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/70">
                {filteredLogs.map((l) => (
                  <tr key={l.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{l.employeeName}</div>
                      <div className="text-[10px] font-mono text-gray-400">
                        {l.empCode} · Device ID: <span className="text-cyan-300">{l.biometricId}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-gray-200">{l.shiftName}</div>
                      <div className="text-[10px] text-purple-300 font-mono">
                        Shift Start Date: {l.attributedShiftDate}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-gray-300">
                      <div>IN: {l.punchInIso}</div>
                      <div className="text-gray-500">OUT: {l.punchOutIso || "Active"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{l.workedHours}h</div>
                      {l.extraHoursLogged > 0 && (
                        <div className="text-[10px] text-cyan-300">
                          +{l.extraHoursLogged}h extra (no auto-OT)
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          l.status === "present"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : l.status === "late"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {l.status.replace("_", " ")}
                        {l.lateMinutes > 0 ? ` (${l.lateMinutes}m)` : ""}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                      No biometric or manual punches recorded yet. Click <strong>Sync ZKTeco Punches</strong> above to test 15-minute grace &amp; overnight shift attribution.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: SHIFT RULES */}
        {activeTab === "shifts" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {shifts.map((s) => (
              <div key={s.id} className="bg-[#141A28] border border-gray-800 rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-orange-300 font-bold">{s.id}</span>
                  {s.isOvernight && (
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold">
                      Overnight Start-Date Attribution
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-bold text-white">{s.name}</h4>
                <p className="text-gray-400">
                  Hours: <strong className="text-white">{s.startTime} – {s.endTime}</strong> · Grace:{" "}
                  <strong className="text-emerald-400">{s.graceMinutes} mins</strong> · Half-Day &lt; {s.halfDayThresholdHours}h
                </p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: CORRECTIONS (EMPLOYEE -> HR APPROVAL) */}
        {activeTab === "corrections" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await postAtt({ action: "request_correction", ...corrForm });
                showToast("Attendance correction submitted for HR approval!");
              }}
              className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
            >
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Emp Code</label>
                <input
                  value={corrForm.empCode}
                  onChange={(e) => setCorrForm({ ...corrForm, empCode: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Employee</label>
                <input
                  value={corrForm.employeeName}
                  onChange={(e) => setCorrForm({ ...corrForm, employeeName: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Shift Date</label>
                <input
                  type="date"
                  value={corrForm.attributedShiftDate}
                  onChange={(e) => setCorrForm({ ...corrForm, attributedShiftDate: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Reason</label>
                <input
                  value={corrForm.reason}
                  onChange={(e) => setCorrForm({ ...corrForm, reason: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer">
                Submit Correction
              </button>
            </form>

            <div className="space-y-2 text-xs">
              {corrections.map((c) => (
                <div key={c.id} className="bg-[#141A28] border border-gray-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-white">{c.employeeName}</span> ({c.empCode}) · Shift {c.attributedShiftDate} · {c.reason}
                    {c.postCloseAuditRequired && (
                      <span className="ml-2 px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                        Post-Close Audited Adjustment
                      </span>
                    )}
                  </div>
                  {c.status === "pending_hr" ? (
                    <button
                      onClick={async () => {
                        await postAtt({ action: "approve_correction", id: c.id, decision: "approved" });
                        showToast("HR approved attendance correction!");
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      HR Approve Correction
                    </button>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase">
                      {c.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: 26th-25th CYCLE CLOSE & PAYROLL HANDOFF */}
        {activeTab === "cycles" && (
          <div className="space-y-4">
            <div className="bg-[#141A28] border border-purple-500/30 rounded-2xl p-5 flex flex-wrap items-end gap-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Cycle Start (e.g. 26th)</label>
                <input
                  type="date"
                  value={cycleStart}
                  onChange={(e) => setCycleStart(e.target.value)}
                  className="bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Cycle End (e.g. 25th)</label>
                <input
                  type="date"
                  value={cycleEnd}
                  onChange={(e) => setCycleEnd(e.target.value)}
                  className="bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Scheduled Working Days</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={scheduledDays}
                  onChange={(e) => setScheduledDays(Number(e.target.value))}
                  className="w-28 bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <button
                onClick={async () => {
                  const d = await postAtt({
                    action: "close_cycle",
                    startDate: cycleStart,
                    endDate: cycleEnd,
                    scheduledWorkingDays: scheduledDays,
                  });
                  if (d.success) {
                    showToast(`Locked ${d.cycle.cycleLabel} & generated deduplicated Payroll Handoff Packet!`);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Lock size={14} /> Close Cycle &amp; Push to Payroll
              </button>
            </div>

            {closedCycles.map((cyc) => (
              <div key={cyc.id} className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Lock size={13} className="text-emerald-400" /> Locked Cycle: {cyc.cycleLabel}
                  </span>
                  <span className="text-gray-400">Closed by {cyc.closedBy}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {(cyc.employeeSummaries || []).map((es: any) => (
                    <div key={es.empCode} className="bg-[#0B101E] border border-gray-800 rounded-xl p-3">
                      <div className="font-bold text-white">{es.employeeName} ({es.empCode})</div>
                      <div className="text-gray-400 mt-1">
                        Payable: <strong className="text-emerald-400">{es.payableDays}/{es.scheduledWorkingDays}d</strong> · Late: {es.lateDays} · Extra: {es.extraHoursLogged}h
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: ZKTECO TERMINALS */}
        {activeTab === "hardware" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const next = [...devices, { id: `ZK-DEV-${devices.length + 1}`, ...devForm, status: "online" }];
                await postAtt({ action: "save_devices", devices: next });
                showToast(`Connected biometric terminal ${devForm.name}!`);
              }}
              className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs"
            >
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Device Model / Label</label>
                <input
                  value={devForm.name}
                  onChange={(e) => setDevForm({ ...devForm, name: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">IP Address</label>
                <input
                  value={devForm.ipAddress}
                  onChange={(e) => setDevForm({ ...devForm, ipAddress: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Gate / Floor</label>
                <input
                  value={devForm.location}
                  onChange={(e) => setDevForm({ ...devForm, location: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer">
                + Register ZKTeco Device
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {devices.map((d) => (
                <div key={d.id} className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">● ONLINE · TCP {d.ipAddress}:{d.port}</span>
                  <h4 className="font-bold text-white text-sm">{d.name}</h4>
                  <p className="text-gray-400">{d.location}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MANUAL / CSV PUNCH MODAL */}
      {isPunchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await postAtt({
                action: "sync_punches",
                punches: [
                  {
                    ...punchForm,
                    punchInIso: new Date(punchForm.punchInIso).toISOString(),
                    punchOutIso: punchForm.punchOutIso ? new Date(punchForm.punchOutIso).toISOString() : null,
                    source: "csv_import",
                  },
                ],
              });
              setIsPunchModalOpen(false);
              showToast("Imported attendance punch & evaluated shift rules!");
            }}
            className="bg-[#141A28] border border-gray-700 rounded-3xl max-w-md w-full p-6 space-y-4 text-xs text-white"
          >
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-base font-bold">Log / Import Device Punch Timestamp</h3>
              <button type="button" onClick={() => setIsPunchModalOpen(false)}><X size={18} /></button>
            </div>
            <div className="bg-gray-900/60 border border-dashed border-gray-700 rounded-xl p-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-cyan-300">Bulk CSV Punch Import</div>
                <div className="text-[10px] text-gray-400">Columns: biometricId, employeeName, shiftName, punchInIso, punchOutIso</div>
              </div>
              <label className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-300 font-bold cursor-pointer shrink-0">
                Upload CSV
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={async (ev) => {
                    const f = ev.target.files?.[0];
                    if (!f) return;
                    const text = await f.text();
                    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
                    const punches: any[] = [];
                    for (let i = 0; i < lines.length; i++) {
                      const cols = lines[i].split(",").map((c) => c.replace(/^"|"$/g, "").trim());
                      if (i === 0 && (cols[0] || "").toLowerCase().includes("biometric")) continue;
                      if (cols.length >= 2 && cols[1]) {
                        punches.push({
                          biometricId: cols[0] || `CSV-${i}`,
                          employeeName: cols[1],
                          shiftName: cols[2] || shifts[0]?.name || "Day Shift (09:00-18:00)",
                          punchInIso: cols[3] ? new Date(cols[3]).toISOString() : new Date().toISOString(),
                          punchOutIso: cols[4] ? new Date(cols[4]).toISOString() : null,
                          source: "csv_import",
                        });
                      }
                    }
                    if (punches.length > 0) {
                      const res = await postAtt({ action: "sync_punches", punches });
                      setIsPunchModalOpen(false);
                      showToast(`Imported ${res.syncedCount || punches.length} CSV attendance punch(es)!`);
                    }
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-300 mb-1 font-bold">ZKTeco Device Emp ID</label>
                <input
                  value={punchForm.biometricId}
                  onChange={(e) => setPunchForm({ ...punchForm, biometricId: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Employee Name</label>
                <input
                  value={punchForm.employeeName}
                  onChange={(e) => setPunchForm({ ...punchForm, employeeName: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-gray-300 mb-1 font-bold">Shift Template</label>
              <select
                value={punchForm.shiftName}
                onChange={(e) => setPunchForm({ ...punchForm, shiftName: e.target.value })}
                className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
              >
                {shifts.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Punch In</label>
                <input
                  type="datetime-local"
                  value={punchForm.punchInIso}
                  onChange={(e) => setPunchForm({ ...punchForm, punchInIso: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Punch Out</label>
                <input
                  type="datetime-local"
                  value={punchForm.punchOutIso}
                  onChange={(e) => setPunchForm({ ...punchForm, punchOutIso: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-gray-800">
              <button type="button" onClick={() => setIsPunchModalOpen(false)} className="px-4 py-2 rounded-xl bg-gray-800">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 font-bold cursor-pointer">Save Punch</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
