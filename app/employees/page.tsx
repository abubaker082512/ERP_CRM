"use client";

import { useState, useEffect, useCallback } from "react";
import StandardModuleHeader from "@/components/shared/StandardModuleHeader";
import { useBranchContext } from "@/lib/branchContext";
import {
  Users,
  Plus,
  ShieldCheck,
  Clock,
  FileCheck,
  AlertTriangle,
  Award,
  UserMinus,
  Briefcase,
  Lock,
  CheckCircle2,
  X,
  Sparkles,
} from "lucide-react";

const MENU_ITEMS = [
  { name: "HRMS Directory & Probation", href: "/employees" },
  { name: "Recruitment Pipeline", href: "/recruitment" },
  { name: "Biometric Attendance", href: "/attendances" },
  { name: "Payroll & Loans", href: "/payroll" },
  { name: "Team & RBAC", href: "/team" },
];

export default function EmployeesHRMSPage() {
  const { activeBranch, currencySymbol } = useBranchContext();
  const [activeTab, setActiveTab] = useState<
    "directory" | "vacancies" | "leaves" | "lifecycle" | "separations"
  >("directory");

  const [employees, setEmployees] = useState<any[]>([]);
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [hrRecords, setHrRecords] = useState<any[]>([]);
  const [grievances, setGrievances] = useState<any[]>([]);
  const [separations, setSeparations] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  // Modals
  const [isEmpModalOpen, setIsEmpModalOpen] = useState(false);
  const [empForm, setEmpForm] = useState({
    name: "",
    empEmail: "",
    phone: "",
    role: "Agent",
    officeName: "Main Center — Floor 2",
    department: "Operations",
    teamName: "Alpha Desk",
    shiftName: "Night Shift (20:00-05:00)",
    biometricId: "",
    probationDays: 90,
    monthlyBasic: 65000,
    onboardingVerified: true,
  });

  const [vacForm, setVacForm] = useState({
    title: "Outbound BPO Closer",
    department: "Sales & Closing",
    officeName: "Main Center",
    headcount: 10,
    proposedSalary: 85000,
  });

  const [leaveForm, setLeaveForm] = useState({
    empCode: "",
    employeeName: "",
    leaveType: "Annual",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    days: 1,
    reason: "",
  });

  const [recForm, setRecForm] = useState({
    category: "appraisal",
    empCode: "",
    employeeName: "",
    title: "",
    notes: "",
  });

  const [sepForm, setSepForm] = useState({
    empCode: "",
    employeeName: "",
    employeeEmail: "",
    type: "Resignation",
    cutoffDate: new Date().toISOString().slice(0, 10),
    revokeImmediately: true,
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4200);
  };

  const getAuth = useCallback(() => {
    const companyId = activeBranch?.id || "CMP-001";
    let email = "";
    try {
      email = JSON.parse(localStorage.getItem("user") || "{}").email || "";
    } catch {}
    return { companyId, email };
  }, [activeBranch?.id]);

  const loadHRData = useCallback(async () => {
    const { companyId, email } = getAuth();
    try {
      const res = await fetch(
        `/api/hr?company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(email)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const d = await res.json();
        setEmployees(Array.isArray(d.employees) ? d.employees : []);
        setVacancies(Array.isArray(d.vacancies) ? d.vacancies : []);
        setLeaves(Array.isArray(d.leaves) ? d.leaves : []);
        setHrRecords(Array.isArray(d.hrRecords) ? d.hrRecords : []);
        setGrievances(Array.isArray(d.grievances) ? d.grievances : []);
        setSeparations(Array.isArray(d.separations) ? d.separations : []);
      }
    } catch {}
  }, [getAuth]);

  useEffect(() => {
    loadHRData();
  }, [loadHRData]);

  const postHR = async (payload: Record<string, any>) => {
    const { companyId, email } = getAuth();
    const res = await fetch("/api/hr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company_id: companyId,
        email,
        companyCode: activeBranch?.code || "BRX",
        currency: activeBranch?.currency || "PKR",
        ...payload,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.success) await loadHRData();
    return data;
  };

  const filteredEmployees = employees.filter((e) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      String(e.name || "").toLowerCase().includes(q) ||
      String(e.empCode || "").toLowerCase().includes(q) ||
      String(e.officeName || "").toLowerCase().includes(q) ||
      String(e.department || "").toLowerCase().includes(q)
    );
  });

  const probationCount = employees.filter((e) => e.probationStatus === "in_probation" || e.probationStatus === "hr_recommended").length;
  const pendingLeavesCount = leaves.filter((l) => l.status !== "hr_approved" && l.status !== "rejected").length;

  return (
    <div className="flex flex-col min-h-screen bg-[#0B101E] text-white">
      {toast && (
        <div className="fixed top-16 right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl flex items-center gap-2">
          <Sparkles size={14} /> {toast}
        </div>
      )}

      <StandardModuleHeader
        moduleName="HRMS & Employee Lifecycle"
        moduleIcon={<Users size={20} />}
        menuItems={MENU_ITEMS}
        searchPlaceholder="Search Employee ID, name, office, or team..."
        onSearch={setSearch}
        onNewClick={() => setIsEmpModalOpen(true)}
        newButtonLabel="+ Onboard Employee"
      />

      <div className="flex-1 p-5 sm:p-6 max-w-7xl mx-auto w-full space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase text-gray-400">Active Workforce</span>
            <div className="text-2xl font-black text-white mt-1">
              {employees.filter((e) => e.status === "active").length}
            </div>
            <p className="text-[11px] text-emerald-400 mt-0.5">Company-scoped Employee IDs</p>
          </div>
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase text-gray-400">Probation Review Queue</span>
            <div className="text-2xl font-black text-amber-400 mt-1">{probationCount}</div>
            <p className="text-[11px] text-gray-400 mt-0.5">HR Review → Admin Confirmation</p>
          </div>
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase text-gray-400">2-Step Leave Approvals</span>
            <div className="text-2xl font-black text-cyan-300 mt-1">{pendingLeavesCount}</div>
            <p className="text-[11px] text-gray-400 mt-0.5">Manager Rec → HR Final Approval</p>
          </div>
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase text-gray-400">Open Approved Vacancies</span>
            <div className="text-2xl font-black text-purple-400 mt-1">
              {vacancies.filter((v) => v.status === "approved").length}
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">Mandatory onboarding gate active</p>
          </div>
        </div>

        {/* Lifecycle Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap p-1 rounded-2xl bg-[#141A28] border border-gray-800 gap-1 text-xs font-bold">
            {(
              [
                { id: "directory", label: `Directory & Probation (${employees.length})` },
                { id: "vacancies", label: `Vacancies & Onboarding (${vacancies.length})` },
                { id: "leaves", label: `2-Step Leaves (${leaves.length})` },
                { id: "lifecycle", label: `Appraisals, Assets & Grievances (${hrRecords.length + grievances.length})` },
                { id: "separations", label: `Exit & Separation (${separations.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 rounded-xl cursor-pointer transition ${
                  activeTab === t.id ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsEmpModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} /> Onboard Employee
          </button>
        </div>

        {/* TAB 1: DIRECTORY & PROBATION */}
        {activeTab === "directory" && (
          <div className="bg-[#141A28] border border-gray-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#0B101E] border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Emp ID &amp; Biometric</th>
                    <th className="px-4 py-3">Employee &amp; Role</th>
                    <th className="px-4 py-3">Office / Dept / Team</th>
                    <th className="px-4 py-3">Shift &amp; Basic Pay</th>
                    <th className="px-4 py-3">Probation &amp; Onboarding</th>
                    <th className="px-4 py-3 text-right">Lifecycle Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/70">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-purple-300">{emp.empCode}</div>
                        <div className="text-[10px] text-gray-500 font-mono">ZKTeco: {emp.biometricId}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-white">{emp.name}</div>
                        <div className="text-[11px] text-gray-400">{emp.role} · {emp.email}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-300">
                        <div>{emp.officeName}</div>
                        <div className="text-[10px] text-gray-400">{emp.department} · {emp.teamName}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-200">{emp.shiftName}</div>
                        <div className="text-[11px] font-bold text-emerald-400">
                          {emp._salaryMasked ? (
                            <span className="text-gray-500 inline-flex items-center gap-1"><Lock size={10} /> Restricted</span>
                          ) : (
                            `${currencySymbol}${Number(emp.monthlyBasic || 0).toLocaleString()} / mo`
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 space-y-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            emp.probationStatus === "confirmed"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : emp.probationStatus === "hr_recommended"
                              ? "bg-cyan-500/20 text-cyan-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {String(emp.probationStatus || "in_probation").replace("_", " ")}
                        </span>
                        {!emp.onboardingVerified && (
                          <div className="text-[10px] text-rose-400 font-semibold"> Onboarding Docs Pending</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        {!emp.onboardingVerified && (
                          <button
                            onClick={async () => {
                              await postHR({ action: "verify_onboarding", id: emp.id });
                              showToast(`Verified mandatory onboarding & activated ${emp.name}!`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer"
                          >
                            Verify Docs &amp; Activate
                          </button>
                        )}
                        {emp.probationStatus === "in_probation" && (
                          <button
                            onClick={async () => {
                              await postHR({ action: "review_probation", id: emp.id, stage: "hr_recommend" });
                              showToast(`HR recommended ${emp.name} for confirmation!`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-600/30 border border-amber-500/40 text-amber-200 font-bold cursor-pointer"
                          >
                            HR Recommend
                          </button>
                        )}
                        {emp.probationStatus === "hr_recommended" && (
                          <button
                            onClick={async () => {
                              await postHR({ action: "review_probation", id: emp.id, stage: "admin_confirm" });
                              showToast(`Admin confirmed permanent employment for ${emp.name}!`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                          >
                            Admin Confirm
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredEmployees.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-gray-400 space-y-3">
                        <div>No employees registered in this workspace yet.</div>
                        <button
                          type="button"
                          onClick={async () => {
                            await postHR({
                              action: "create_employee",
                              name: "Zainab Tariq",
                              empEmail: "zainab.closer@center.local",
                              role: "Senior Closer",
                              officeName: "Center Floor 2",
                              department: "Outbound Sales",
                              teamName: "Team Alpha",
                              shiftName: "Night Shift (20:00-05:00)",
                              biometricId: "ZK-1001",
                              monthlyBasic: 85000,
                              probationDays: 90,
                            });
                            showToast("Loaded sample HRMS employee with ZKTeco ID & 90-day probation!");
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-bold cursor-pointer"
                        >
                          + Load Sample Employee Record
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: VACANCIES (HR CREATES -> ADMIN APPROVES) */}
        {activeTab === "vacancies" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await postHR({ action: "create_vacancy", ...vacForm });
                showToast("Vacancy created & routed for Admin Hiring Approval!");
              }}
              className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
            >
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Position Title</label>
                <input
                  value={vacForm.title}
                  onChange={(e) => setVacForm({ ...vacForm, title: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Office / Site</label>
                <input
                  value={vacForm.officeName}
                  onChange={(e) => setVacForm({ ...vacForm, officeName: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Headcount</label>
                <input
                  type="number"
                  value={vacForm.headcount}
                  onChange={(e) => setVacForm({ ...vacForm, headcount: Number(e.target.value) })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Budgeted Monthly Pay</label>
                <input
                  type="number"
                  value={vacForm.proposedSalary}
                  onChange={(e) => setVacForm({ ...vacForm, proposedSalary: Number(e.target.value) })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold cursor-pointer">
                Submit Vacancy (HR)
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vacancies.map((v) => (
                <div key={v.id} className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono text-[10px] text-purple-300 font-bold">{v.id} · {v.officeName}</span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{v.title} ({v.headcount} seats)</h4>
                    <p className="text-gray-400">Budget: {currencySymbol}{Number(v.proposedSalary || 0).toLocaleString()}/mo</p>
                  </div>
                  {v.status === "pending_admin_approval" ? (
                    <button
                      onClick={async () => {
                        await postHR({ action: "approve_vacancy", id: v.id, decision: "approved" });
                        showToast(`Admin approved vacancy ${v.id}!`);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                    >
                      Admin Approve
                    </button>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold uppercase text-[10px]">
                      {v.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: 2-STEP LEAVE APPROVAL (MANAGER REC -> HR FINAL) */}
        {activeTab === "leaves" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await postHR({ action: "request_leave", ...leaveForm });
                showToast("Leave request submitted → routed to Team Manager for recommendation!");
              }}
              className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end text-xs"
            >
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Emp Code</label>
                <input
                  required
                  placeholder="BRX-EMP-0001"
                  value={leaveForm.empCode}
                  onChange={(e) => setLeaveForm({ ...leaveForm, empCode: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Employee Name</label>
                <input
                  required
                  placeholder="Staff Name"
                  value={leaveForm.employeeName}
                  onChange={(e) => setLeaveForm({ ...leaveForm, employeeName: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Leave Type</label>
                <select
                  value={leaveForm.leaveType}
                  onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Annual">Annual Paid</option>
                  <option value="Sick">Sick / Medical</option>
                  <option value="Casual">Casual</option>
                  <option value="Unpaid (LWP)">Unpaid (LWP)</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Start Date</label>
                <input
                  type="date"
                  value={leaveForm.startDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Days</label>
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={leaveForm.days}
                  onChange={(e) => setLeaveForm({ ...leaveForm, days: Number(e.target.value) })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer">
                Request Leave
              </button>
            </form>

            <div className="space-y-2">
              {leaves.map((lv) => (
                <div key={lv.id} className="bg-[#141A28] border border-gray-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-white">{lv.employeeName}</span>{" "}
                    <span className="font-mono text-purple-300">({lv.empCode})</span> ·{" "}
                    <span className="text-cyan-300 font-semibold">{lv.leaveType} ({lv.days}d)</span> · {lv.startDate}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-gray-300 text-[10px] font-bold uppercase">
                      {lv.status.replace("_", " ")}
                    </span>
                    {lv.status === "pending_manager" && (
                      <button
                        onClick={async () => {
                          await postHR({ action: "review_leave", id: lv.id, step: "manager_recommend" });
                          showToast("Manager recommended leave → routed to HR for final approval!");
                        }}
                        className="px-3 py-1 rounded-lg bg-amber-600 text-white font-bold cursor-pointer"
                      >
                        1. Manager Recommend
                      </button>
                    )}
                    {lv.status === "manager_recommended" && (
                      <button
                        onClick={async () => {
                          await postHR({ action: "review_leave", id: lv.id, step: "hr_approve" });
                          showToast("HR approved leave (synced with Attendance Cycle)!");
                        }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        2. HR Final Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: APPRAISALS, WARNINGS, ASSETS & CONFIDENTIAL GRIEVANCES */}
        {activeTab === "lifecycle" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await postHR({
                  action: "log_hr_record",
                  category: recForm.category,
                  empCode: recForm.empCode,
                  employeeName: recForm.employeeName,
                  subject: recForm.title,
                  title: recForm.title,
                  details: recForm.notes,
                  notes: recForm.notes,
                });
                setRecForm({ ...recForm, title: "", notes: "" });
                showToast(`Logged ${recForm.category} record!`);
              }}
              className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
            >
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Record Type</label>
                <select
                  value={recForm.category}
                  onChange={(e) => setRecForm({ ...recForm, category: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="appraisal">Performance Appraisal</option>
                  <option value="warning">Disciplinary Warning</option>
                  <option value="asset">Company Asset / Headset Issued</option>
                  <option value="grievance">Confidential Grievance (HR-Only)</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Employee Name</label>
                <input
                  required
                  value={recForm.employeeName}
                  onChange={(e) => setRecForm({ ...recForm, employeeName: e.target.value })}
                  placeholder="Staff Name"
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Title / Asset Serial</label>
                <input
                  required
                  value={recForm.title}
                  onChange={(e) => setRecForm({ ...recForm, title: e.target.value })}
                  placeholder="e.g. Jabra Biz 2400 Headset #44"
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Notes / Outcome</label>
                <input
                  value={recForm.notes}
                  onChange={(e) => setRecForm({ ...recForm, notes: e.target.value })}
                  placeholder="Remarks..."
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold cursor-pointer">
                Save HR Record
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {hrRecords.map((r) => (
                <div key={r.id} className="bg-[#141A28] border border-gray-800 rounded-xl p-4 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-purple-400">{r.category}</span>
                  <h4 className="font-bold text-white">{r.title} — {r.employeeName}</h4>
                  <p className="text-gray-400">{r.notes}</p>
                </div>
              ))}
              {grievances.map((g) => (
                <div key={g.id} className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-4 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-rose-400 flex items-center gap-1">
                    <Lock size={11} /> Confidential HR Grievance
                  </span>
                  <h4 className="font-bold text-white">{g.subject} ({g.employeeName})</h4>
                  <p className="text-gray-300">{g.details}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: SEPARATION, IMMEDIATE ACCESS CUTOFF & EXIT CLEARANCE */}
        {activeTab === "separations" && (
          <div className="space-y-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await postHR({ action: "submit_separation", ...sepForm });
                showToast("Separation logged! Access cutoff decoupled cleanly from F&F financial settlement.");
              }}
              className="bg-[#141A28] border border-gray-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-xs"
            >
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Emp Code</label>
                <input
                  required
                  value={sepForm.empCode}
                  onChange={(e) => setSepForm({ ...sepForm, empCode: e.target.value })}
                  placeholder="BRX-EMP-0001"
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Employee Name</label>
                <input
                  required
                  value={sepForm.employeeName}
                  onChange={(e) => setSepForm({ ...sepForm, employeeName: e.target.value })}
                  placeholder="Name"
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Login Email (For Cutoff)</label>
                <input
                  required
                  value={sepForm.employeeEmail}
                  onChange={(e) => setSepForm({ ...sepForm, employeeEmail: e.target.value })}
                  placeholder="agent@center.local"
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1 font-bold">Separation Type</label>
                <select
                  value={sepForm.type}
                  onChange={(e) => setSepForm({ ...sepForm, type: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Resignation">Voluntary Resignation</option>
                  <option value="Termination">Termination for Cause</option>
                  <option value="End of Probation">End of Probation</option>
                </select>
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer">
                Revoke Access &amp; Start Exit
              </button>
            </form>

            <div className="space-y-2 text-xs">
              {separations.map((s) => (
                <div key={s.id} className="bg-[#141A28] border border-gray-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-white">{s.employeeName}</span> ({s.empCode}) · {s.type} · Cutoff: {s.cutoffDate}
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      System Access: <strong className="text-rose-400">{s.accessRevoked ? "REVOKED (Historical Records Preserved)" : "Pending"}</strong> · Settlement: <strong className="text-amber-300">{s.settlementStatus}</strong>
                    </div>
                  </div>
                  {!s.adminApproved && (
                    <button
                      onClick={async () => {
                        await postHR({ action: "approve_separation", id: s.id });
                        showToast("Admin approved exit clearance & F&F handoff!");
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
                    >
                      Admin Approve Exit &amp; F&amp;F
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ONBOARD EMPLOYEE MODAL */}
      {isEmpModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const d = await postHR({ action: "create_employee", ...empForm });
              if (d.success) {
                setIsEmpModalOpen(false);
                showToast(`Created ${d.employee.empCode} (${d.employee.name})!`);
              }
            }}
            className="bg-[#141A28] border border-gray-700 rounded-3xl max-w-lg w-full p-6 space-y-4 text-xs text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h3 className="text-base font-bold">Onboard Employee (Auto Company ID + Probation)</h3>
              <button type="button" onClick={() => setIsEmpModalOpen(false)}><X size={18} /></button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Full Name *</label>
                <input
                  required
                  value={empForm.name}
                  onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Login Email *</label>
                <input
                  required
                  type="email"
                  value={empForm.empEmail}
                  onChange={(e) => setEmpForm({ ...empForm, empEmail: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Office / Floor</label>
                <input
                  value={empForm.officeName}
                  onChange={(e) => setEmpForm({ ...empForm, officeName: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Department</label>
                <input
                  value={empForm.department}
                  onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Team / Desk</label>
                <input
                  value={empForm.teamName}
                  onChange={(e) => setEmpForm({ ...empForm, teamName: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Role</label>
                <select
                  value={empForm.role}
                  onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Agent">Agent / Fronter</option>
                  <option value="Closer">Senior Closer</option>
                  <option value="Team Lead">Team Lead</option>
                  <option value="QA">QA Evaluator</option>
                  <option value="HR">HR Specialist</option>
                  <option value="Finance">Finance / Payroll</option>
                  <option value="Admin">Center Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">ZKTeco Device ID</label>
                <input
                  value={empForm.biometricId}
                  onChange={(e) => setEmpForm({ ...empForm, biometricId: e.target.value })}
                  placeholder="Auto (e.g. ZK-1001)"
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Probation Days</label>
                <input
                  type="number"
                  value={empForm.probationDays}
                  onChange={(e) => setEmpForm({ ...empForm, probationDays: Number(e.target.value) })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Assigned Shift</label>
                <select
                  value={empForm.shiftName}
                  onChange={(e) => setEmpForm({ ...empForm, shiftName: e.target.value })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Night Shift (20:00-05:00)">Night Shift (20:00-05:00 Overnight)</option>
                  <option value="Day Shift (09:00-18:00)">Day Shift (09:00-18:00)</option>
                  <option value="UK/EU Swing (14:00-23:00)">UK/EU Swing (14:00-23:00)</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-300 mb-1 font-bold">Monthly Basic ({currencySymbol.trim()})</label>
                <input
                  type="number"
                  value={empForm.monthlyBasic}
                  onChange={(e) => setEmpForm({ ...empForm, monthlyBasic: Number(e.target.value) })}
                  className="w-full bg-[#0B101E] border border-gray-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-emerald-300 cursor-pointer">
              <input
                type="checkbox"
                checked={empForm.onboardingVerified}
                onChange={(e) => setEmpForm({ ...empForm, onboardingVerified: e.target.checked })}
              />
              <span>Mandatory onboarding documents verified (uncheck to hold in Pending Onboarding gate)</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-800">
              <button type="button" onClick={() => setIsEmpModalOpen(false)} className="px-4 py-2 rounded-xl bg-gray-800">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold cursor-pointer">
                Create Employee Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
