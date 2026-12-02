import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";
import { resolveViewerAccess, filterAndMaskCollection } from "@/lib/rbacGuard";

export const dynamic = "force-dynamic";

export interface HREmployeeMaster {
  id: string;
  empCode: string;
  biometricId: string;
  name: string;
  email: string;
  phone: string;
  companyCode: string;
  officeName: string;
  department: string;
  teamName: string;
  role: string;
  shiftName: string;
  assignedCampaigns: string[];
  joinDate: string;
  probationDays: number;
  probationEndsAt: string;
  probationStatus: "in_probation" | "hr_recommended" | "confirmed" | "extended";
  onboardingVerified: boolean;
  status: "pending_onboarding" | "active" | "on_leave" | "separated";
  annualSalary?: number;
  monthlyBasic?: number;
  currency: string;
  payStructure: "fixed" | "hourly" | "daily" | "commission" | "hybrid";
  bankName?: string;
  bankAccount?: string;
  documents: { name: string; verified: boolean; uploadedAt: string }[];
  effectiveHistory: {
    effectiveDate: string;
    changeType: string;
    role: string;
    officeName: string;
    department: string;
    monthlyBasic?: number;
    approvedBy: string;
    remarks: string;
  }[];
  createdAt: string;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;
  const viewerEmail = (searchParams.get("viewer_email") || email || "").trim().toLowerCase() || undefined;
  const viewerRole = searchParams.get("viewer_role") || undefined;

  if (!rawCompanyId && !email) {
    return NextResponse.json({
      success: true,
      employees: [],
      vacancies: [],
      leaves: [],
      hrRecords: [],
      grievances: [],
      separations: [],
    });
  }

  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
  }

  const { ctx, members } = await resolveViewerAccess(clusterId, viewerEmail, viewerRole);
  if (ctx.isDeactivated) {
    return NextResponse.json({ success: false, error: "DEACTIVATED_ACCOUNT" }, { status: 403 });
  }

  const [employees, vacancies, leaves, hrRecords, grievances, separations] = await Promise.all([
    readClusterCollection<HREmployeeMaster[]>(clusterId, "hr_employees_master", []),
    readClusterCollection<any[]>(clusterId, "hr_vacancies", []),
    readClusterCollection<any[]>(clusterId, "hr_leaves", []),
    readClusterCollection<any[]>(clusterId, "hr_lifecycle_records", []),
    readClusterCollection<any[]>(clusterId, "hr_grievances", []),
    readClusterCollection<any[]>(clusterId, "hr_separations", []),
  ]);

  const visibleEmployees = filterAndMaskCollection(
    employees,
    ctx,
    members,
    (e) => ({
      email: e.email,
      officeName: e.officeName,
      department: e.department,
      teamName: e.teamName,
    }),
    { allowSelfSalary: true }
  );

  const visibleLeaves = filterAndMaskCollection(leaves, ctx, members, (l) => ({
    email: l.employeeEmail,
    department: l.department,
  }));

  const visibleGrievances = ctx.canApproveHrActions
    ? grievances
    : grievances.filter((g) => (g.employeeEmail || "").toLowerCase() === ctx.email);

  return NextResponse.json(
    {
      success: true,
      clusterId,
      viewerScope: ctx.scope,
      canManageHR: ctx.canApproveHrActions,
      canApproveAdmin: ctx.canApproveAdminActions,
      employees: visibleEmployees,
      vacancies,
      leaves: visibleLeaves,
      hrRecords: ctx.canApproveHrActions
        ? hrRecords
        : hrRecords.filter((r) => (r.employeeEmail || "").toLowerCase() === ctx.email),
      grievances: visibleGrievances,
      separations: ctx.canApproveHrActions ? separations : [],
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.owner_email || body.email || "").trim().toLowerCase() || undefined;
    const viewerEmail = String(body.viewer_email || email || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(
      body.company_id || body.companyId || body.cluster_id || body.clusterId,
      email
    );

    const access = await verifyClusterAccess(clusterId, email);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
    }

    const { ctx } = await resolveViewerAccess(clusterId, viewerEmail, body.viewer_role);
    if (ctx.isDeactivated) {
      return NextResponse.json({ success: false, error: "DEACTIVATED_ACCOUNT" }, { status: 403 });
    }

    const action = body.action || "create_employee";
    const nowIso = new Date().toISOString();
    const todayStr = nowIso.slice(0, 10);

    // 1. Recruitment Vacancy Approval (HR creates -> Admin approves)
    if (action === "create_vacancy") {
      const vacancies = await readClusterCollection<any[]>(clusterId, "hr_vacancies", []);
      const vac = {
        id: `VAC-${String(vacancies.length + 1).padStart(3, "0")}`,
        title: String(body.title || "Call Center Specialist"),
        department: String(body.department || "Operations"),
        officeName: String(body.officeName || "Main Center"),
        headcount: Math.max(1, Number(body.headcount || 5)),
        proposedSalary: Number(body.proposedSalary || 0),
        currency: String(body.currency || "PKR"),
        status: ctx.canApproveAdminActions && body.autoApprove ? "approved" : "pending_admin_approval",
        createdBy: viewerEmail || "HR",
        approvedBy: ctx.canApproveAdminActions && body.autoApprove ? viewerEmail : null,
        createdAt: nowIso,
      };
      const next = [vac, ...vacancies];
      await writeClusterCollection(clusterId, "hr_vacancies", next, { ownerEmail: email });
      return NextResponse.json({ success: true, vacancy: vac, vacancies: next });
    }

    if (action === "approve_vacancy") {
      const vacancies = await readClusterCollection<any[]>(clusterId, "hr_vacancies", []);
      const next = vacancies.map((v) =>
        v.id === body.id
          ? { ...v, status: body.decision === "rejected" ? "rejected" : "approved", approvedBy: viewerEmail || "Admin", approvedAt: nowIso }
          : v
      );
      await writeClusterCollection(clusterId, "hr_vacancies", next, { ownerEmail: email });
      return NextResponse.json({ success: true, vacancies: next });
    }

    // 2. Employee Creation with Company-Specific Auto ID, Probation & Mandatory Onboarding Check
    if (action === "create_employee") {
      const employees = await readClusterCollection<HREmployeeMaster[]>(clusterId, "hr_employees_master", []);
      const prefix = String(body.companyCode || "BRX").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5) || "BRX";
      const seq = employees.length + 1;
      const empCode = body.empCode || `${prefix}-EMP-${String(seq).padStart(4, "0")}`;
      const probDays = Math.max(0, Number(body.probationDays ?? 90));
      const joinDate = String(body.joinDate || todayStr);
      const probEnd = new Date(new Date(joinDate).getTime() + probDays * 86400000).toISOString().slice(0, 10);
      const onboardingVerified = body.onboardingVerified !== false;
      const monthlyBasic = Number(body.monthlyBasic ?? (body.annualSalary ? Number(body.annualSalary) / 12 : 65000));

      const created: HREmployeeMaster = {
        id: `EMP-${Date.now()}-${seq}`,
        empCode,
        biometricId: String(body.biometricId || `ZK-${1000 + seq}`),
        name: String(body.name || "New Employee").trim(),
        email: String(body.empEmail || body.employeeEmail || `emp${seq}@company.local`).trim().toLowerCase(),
        phone: String(body.phone || ""),
        companyCode: prefix,
        officeName: String(body.officeName || "Main Office"),
        department: String(body.department || "Operations"),
        teamName: String(body.teamName || "Alpha Team"),
        role: String(body.role || "Agent"),
        shiftName: String(body.shiftName || "Night Shift (20:00-05:00)"),
        assignedCampaigns: Array.isArray(body.assignedCampaigns) ? body.assignedCampaigns : [],
        joinDate,
        probationDays: probDays,
        probationEndsAt: probEnd,
        probationStatus: probDays > 0 ? "in_probation" : "confirmed",
        onboardingVerified,
        status: onboardingVerified ? "active" : "pending_onboarding",
        annualSalary: monthlyBasic * 12,
        monthlyBasic,
        currency: String(body.currency || "PKR"),
        payStructure: body.payStructure || "fixed",
        bankName: body.bankName || "",
        bankAccount: body.bankAccount || "",
        documents: Array.isArray(body.documents)
          ? body.documents
          : [
              { name: "National ID / CNIC", verified: onboardingVerified, uploadedAt: todayStr },
              { name: "Signed Offer & NDA", verified: onboardingVerified, uploadedAt: todayStr },
            ],
        effectiveHistory: [
          {
            effectiveDate: joinDate,
            changeType: "Initial Onboarding",
            role: String(body.role || "Agent"),
            officeName: String(body.officeName || "Main Office"),
            department: String(body.department || "Operations"),
            monthlyBasic,
            approvedBy: viewerEmail || "Admin",
            remarks: `${probDays}-day probation assigned`,
          },
        ],
        createdAt: nowIso,
      };

      const next = [created, ...employees];
      await writeClusterCollection(clusterId, "hr_employees_master", next, { ownerEmail: email });
      return NextResponse.json({ success: true, employee: created, employees: next });
    }

    // 3. Verify Onboarding Gate / Probation Review / Admin Confirmation / Effective-Dated Promotion
    if (action === "verify_onboarding" || action === "review_probation" || action === "update_assignment") {
      const employees = await readClusterCollection<HREmployeeMaster[]>(clusterId, "hr_employees_master", []);
      const next = employees.map((emp) => {
        if (emp.id !== body.id && emp.empCode !== body.empCode) return emp;

        if (action === "verify_onboarding") {
          return {
            ...emp,
            onboardingVerified: true,
            status: "active" as const,
            documents: emp.documents.map((d) => ({ ...d, verified: true })),
          };
        }

        if (action === "review_probation") {
          const nextProbStatus =
            body.stage === "admin_confirm"
              ? ("confirmed" as const)
              : body.stage === "extend"
              ? ("extended" as const)
              : ("hr_recommended" as const);
          return {
            ...emp,
            probationStatus: nextProbStatus,
            effectiveHistory: [
              {
                effectiveDate: todayStr,
                changeType: `Probation ${nextProbStatus.replace("_", " ")}`,
                role: emp.role,
                officeName: emp.officeName,
                department: emp.department,
                monthlyBasic: emp.monthlyBasic,
                approvedBy: viewerEmail || "HR/Admin",
                remarks: String(body.remarks || "Probation lifecycle milestone"),
              },
              ...emp.effectiveHistory,
            ],
          };
        }

        // Effective-dated promotion / increment / transfer
        const newRole = body.role || emp.role;
        const newOffice = body.officeName || emp.officeName;
        const newDept = body.department || emp.department;
        const newBasic = body.monthlyBasic !== undefined ? Number(body.monthlyBasic) : emp.monthlyBasic;
        const effDate = String(body.effectiveDate || todayStr);
        return {
          ...emp,
          role: newRole,
          officeName: newOffice,
          department: newDept,
          teamName: body.teamName || emp.teamName,
          assignedCampaigns: Array.isArray(body.assignedCampaigns) ? body.assignedCampaigns : emp.assignedCampaigns,
          monthlyBasic: newBasic,
          annualSalary: (newBasic || 0) * 12,
          effectiveHistory: [
            {
              effectiveDate: effDate,
              changeType: String(body.changeType || "Promotion / Salary Revision"),
              role: newRole,
              officeName: newOffice,
              department: newDept,
              monthlyBasic: newBasic,
              approvedBy: viewerEmail || "Admin",
              remarks: String(body.remarks || "Admin-approved effective change"),
            },
            ...emp.effectiveHistory,
          ],
        };
      });
      await writeClusterCollection(clusterId, "hr_employees_master", next, { ownerEmail: email });
      return NextResponse.json({ success: true, employees: next });
    }

    // 4. Two-Step Leave Approval (Employee -> Manager Recommendation -> HR Final Approval)
    if (action === "request_leave" || action === "review_leave") {
      const leaves = await readClusterCollection<any[]>(clusterId, "hr_leaves", []);
      if (action === "request_leave") {
        const created = {
          id: `LV-${Date.now().toString().slice(-6)}`,
          empCode: body.empCode || "",
          employeeName: String(body.employeeName || "Employee"),
          employeeEmail: String(body.employeeEmail || viewerEmail || ""),
          department: String(body.department || "Operations"),
          leaveType: String(body.leaveType || "Annual"),
          startDate: String(body.startDate || todayStr),
          endDate: String(body.endDate || todayStr),
          days: Math.max(0.5, Number(body.days || 1)),
          reason: String(body.reason || ""),
          status: "pending_manager",
          managerRecommendedBy: null,
          hrApprovedBy: null,
          createdAt: nowIso,
        };
        const next = [created, ...leaves];
        await writeClusterCollection(clusterId, "hr_leaves", next, { ownerEmail: email });
        return NextResponse.json({ success: true, leave: created, leaves: next });
      } else {
        const next = leaves.map((lv) => {
          if (lv.id !== body.id) return lv;
          if (body.step === "manager_recommend") {
            return {
              ...lv,
              status: body.decision === "rejected" ? "rejected" : "manager_recommended",
              managerRecommendedBy: viewerEmail || "Team Manager",
            };
          }
          return {
            ...lv,
            status: body.decision === "rejected" ? "rejected" : "hr_approved",
            hrApprovedBy: viewerEmail || "HR Final Approval",
          };
        });
        await writeClusterCollection(clusterId, "hr_leaves", next, { ownerEmail: email });
        return NextResponse.json({ success: true, leaves: next });
      }
    }

    // 5. Appraisals, Warnings, Assets, and Confidential Grievances
    if (action === "log_hr_record") {
      const category = String(body.category || "appraisal");
      if (category === "grievance") {
        const grievances = await readClusterCollection<any[]>(clusterId, "hr_grievances", []);
        const item = {
          id: `GRV-${Date.now().toString().slice(-5)}`,
          employeeName: String(body.employeeName || "Confidential"),
          employeeEmail: String(body.employeeEmail || viewerEmail || ""),
          subject: String(body.subject || "Workplace Grievance"),
          details: String(body.details || ""),
          status: "open_confidential",
          createdAt: nowIso,
        };
        const next = [item, ...grievances];
        await writeClusterCollection(clusterId, "hr_grievances", next, { ownerEmail: email });
        return NextResponse.json({ success: true, grievance: item, grievances: next });
      }

      const records = await readClusterCollection<any[]>(clusterId, "hr_lifecycle_records", []);
      const rec = {
        id: `HRR-${Date.now().toString().slice(-5)}`,
        category, // appraisal | warning | asset | transfer
        empCode: String(body.empCode || ""),
        employeeName: String(body.employeeName || ""),
        employeeEmail: String(body.employeeEmail || ""),
        title: String(body.title || ""),
        notes: String(body.notes || ""),
        loggedBy: viewerEmail || "HR",
        createdAt: nowIso,
      };
      const next = [rec, ...records];
      await writeClusterCollection(clusterId, "hr_lifecycle_records", next, { ownerEmail: email });
      return NextResponse.json({ success: true, record: rec, hrRecords: next });
    }

    // 6. Separation & Exit Clearance (Immediate Access Cutoff Independent of F&F Settlement)
    if (action === "submit_separation" || action === "approve_separation") {
      const separations = await readClusterCollection<any[]>(clusterId, "hr_separations", []);
      const employees = await readClusterCollection<HREmployeeMaster[]>(clusterId, "hr_employees_master", []);
      const members = await readClusterCollection<any[]>(clusterId, "team_members", []);

      if (action === "submit_separation") {
        const sep = {
          id: `SEP-${Date.now().toString().slice(-5)}`,
          empCode: String(body.empCode || ""),
          employeeName: String(body.employeeName || ""),
          employeeEmail: String(body.employeeEmail || "").toLowerCase(),
          type: String(body.type || "Resignation"),
          cutoffDate: String(body.cutoffDate || todayStr),
          accessRevoked: Boolean(body.revokeImmediately),
          exitClearanceStatus: "pending_it_hr",
          settlementStatus: "pending_finance_review",
          adminApproved: false,
          createdAt: nowIso,
        };
        const nextSep = [sep, ...separations];
        await writeClusterCollection(clusterId, "hr_separations", nextSep, { ownerEmail: email });

        if (sep.accessRevoked) {
          const nextMembers = members.map((m) =>
            (m.email || "").toLowerCase() === sep.employeeEmail
              ? { ...m, status: "deactivated", deactivatedAt: nowIso }
              : m
          );
          await writeClusterCollection(clusterId, "team_members", nextMembers, { ownerEmail: email });
          const nextEmp = employees.map((e) =>
            e.empCode === sep.empCode || e.email === sep.employeeEmail ? { ...e, status: "separated" as const } : e
          );
          await writeClusterCollection(clusterId, "hr_employees_master", nextEmp, { ownerEmail: email });
        }
        return NextResponse.json({ success: true, separation: sep, separations: nextSep });
      } else {
        let targetEmail = "";
        let targetCode = "";
        const nextSep = separations.map((s) => {
          if (s.id !== body.id) return s;
          targetEmail = s.employeeEmail;
          targetCode = s.empCode;
          return {
            ...s,
            accessRevoked: true,
            exitClearanceStatus: body.exitClearanceStatus || "cleared",
            settlementStatus: body.settlementStatus || "approved_for_fnf",
            adminApproved: true,
            approvedBy: viewerEmail || "Admin",
          };
        });
        await writeClusterCollection(clusterId, "hr_separations", nextSep, { ownerEmail: email });

        if (targetEmail || targetCode) {
          const nextMembers = members.map((m) =>
            (m.email || "").toLowerCase() === targetEmail ? { ...m, status: "deactivated", deactivatedAt: nowIso } : m
          );
          await writeClusterCollection(clusterId, "team_members", nextMembers, { ownerEmail: email });
          const nextEmp = employees.map((e) =>
            e.empCode === targetCode || e.email === targetEmail ? { ...e, status: "separated" as const } : e
          );
          await writeClusterCollection(clusterId, "hr_employees_master", nextEmp, { ownerEmail: email });
        }
        return NextResponse.json({ success: true, separations: nextSep });
      }
    }

    return NextResponse.json({ success: false, error: `Unknown HR action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "HR request failed" }, { status: 500 });
  }
}
