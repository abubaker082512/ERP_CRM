import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";
import { resolveViewerAccess, filterAndMaskCollection } from "@/lib/rbacGuard";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;
  const viewerEmail = (searchParams.get("viewer_email") || email || "").trim().toLowerCase() || undefined;
  const viewerRole = searchParams.get("viewer_role") || undefined;

  if (!rawCompanyId && !email) {
    return NextResponse.json({
      success: true,
      runs: [],
      payslips: [],
      loans: [],
      adjustments: [],
      campaignAllocations: [],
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

  const [runs, payslips, loans, adjustments, campaignAllocations] = await Promise.all([
    readClusterCollection<any[]>(clusterId, "payroll_runs", []),
    readClusterCollection<any[]>(clusterId, "payroll_payslips", []),
    readClusterCollection<any[]>(clusterId, "payroll_loans", []),
    readClusterCollection<any[]>(clusterId, "payroll_adjustments", []),
    readClusterCollection<any[]>(clusterId, "payroll_campaign_allocations", []),
  ]);

  // Employees only see their own published payslips; HR/Finance/Admin see all
  const visiblePayslips = ctx.canViewSalaryAndSensitiveHR
    ? payslips
    : payslips.filter(
        (ps) =>
          ps.payslipPublished === true &&
          (ps.employeeEmail || "").toLowerCase() === ctx.email
      );

  const visibleLoans = filterAndMaskCollection(
    loans,
    ctx,
    members,
    (l) => ({ email: l.employeeEmail }),
    { allowSelfSalary: true }
  );

  return NextResponse.json(
    {
      success: true,
      clusterId,
      runs: ctx.canViewSalaryAndSensitiveHR ? runs : [],
      payslips: visiblePayslips,
      loans: visibleLoans,
      adjustments: ctx.canViewSalaryAndSensitiveHR ? adjustments : [],
      campaignAllocations: ctx.canViewSalaryAndSensitiveHR ? campaignAllocations : [],
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.owner_email || body.email || "").trim().toLowerCase() || undefined;
    const clusterId = resolveSafeClusterId(
      body.company_id || body.companyId || body.cluster_id || body.clusterId,
      email
    );

    const access = await verifyClusterAccess(clusterId, email);
    if (!access.allowed) {
      return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
    }

    const action = body.action || "create_run";
    const nowIso = new Date().toISOString();
    const todayStr = nowIso.slice(0, 10);

    // 1. Request / Approve / Disburse Advance or Loan (Recover ONLY after disbursement!)
    if (action === "request_loan" || action === "approve_disburse_loan") {
      const loans = await readClusterCollection<any[]>(clusterId, "payroll_loans", []);
      if (action === "request_loan") {
        const principal = Math.max(0, Number(body.principal || 15000));
        const installment = Math.max(1, Number(body.monthlyInstallment || Math.round(principal / 3)));
        const ln = {
          id: `LN-${Date.now().toString().slice(-6)}`,
          empCode: String(body.empCode || "BRX-EMP-0001"),
          employeeName: String(body.employeeName || "Employee"),
          employeeEmail: String(body.employeeEmail || ""),
          type: String(body.type || "Salary Advance"),
          principal,
          monthlyInstallment: installment,
          remainingBalance: principal,
          status: "pending_approval", // pending_approval -> approved -> disbursed -> paid_off
          disbursed: false,
          createdAt: nowIso,
        };
        const next = [ln, ...loans];
        await writeClusterCollection(clusterId, "payroll_loans", next, { ownerEmail: email });
        return NextResponse.json({ success: true, loan: ln, loans: next });
      } else {
        const next = loans.map((l) =>
          l.id === body.id
            ? {
                ...l,
                status: body.markDisbursed ? "disbursed" : "approved",
                disbursed: Boolean(body.markDisbursed),
                disbursedAt: body.markDisbursed ? nowIso : l.disbursedAt,
                approvedBy: email || "Admin",
              }
            : l
        );
        await writeClusterCollection(clusterId, "payroll_loans", next, { ownerEmail: email });
        return NextResponse.json({ success: true, loans: next });
      }
    }

    // 2. Approved Payroll Adjustments (Incentives, Commissions, Bonuses, Approved QA/HR Deductions)
    if (action === "add_adjustment") {
      const adjustments = await readClusterCollection<any[]>(clusterId, "payroll_adjustments", []);
      const adj = {
        id: `PADJ-${Date.now().toString().slice(-6)}`,
        empCode: String(body.empCode || "BRX-EMP-0001"),
        employeeName: String(body.employeeName || "Employee"),
        type: body.type || "incentive", // incentive | bonus | commission | allowance | deduction
        amount: Number(body.amount || 0),
        status: body.adminApproved ? "admin_approved" : "hr_reviewed",
        approvedBy: email || "HR/Admin",
        notes: String(body.notes || ""),
        appliedRunId: null,
        createdAt: nowIso,
      };
      const next = [adj, ...adjustments];
      await writeClusterCollection(clusterId, "payroll_adjustments", next, { ownerEmail: email });
      return NextResponse.json({ success: true, adjustment: adj, adjustments: next });
    }

    // 3. Create Payroll Run from Closed 26th-25th Attendance Cycle (Zero Duplicate Deductions + Campaign Allocation)
    if (action === "create_run") {
      const [runs, payslips, hrEmps, closedCycles, loans, adjustments, allocs] = await Promise.all([
        readClusterCollection<any[]>(clusterId, "payroll_runs", []),
        readClusterCollection<any[]>(clusterId, "payroll_payslips", []),
        readClusterCollection<any[]>(clusterId, "hr_employees_master", []),
        readClusterCollection<any[]>(clusterId, "attendance_closed_cycles", []),
        readClusterCollection<any[]>(clusterId, "payroll_loans", []),
        readClusterCollection<any[]>(clusterId, "payroll_adjustments", []),
        readClusterCollection<any[]>(clusterId, "payroll_campaign_allocations", []),
      ]);

      const targetCycle =
        (body.cycleId ? closedCycles.find((c) => c.id === body.cycleId) : closedCycles[0]) || null;
      const currency = String(body.currency || "PKR");
      const period = String(body.period || targetCycle?.cycleLabel || "2026-10-26 to 2026-11-25");
      const paydayDeadline = String(body.paydayDeadline || "5th of Month");
      const runId = `PRUN-${Date.now().toString().slice(-5)}`;

      const activeEmps =
        hrEmps.filter((e) => e.status !== "separated").length > 0
          ? hrEmps.filter((e) => e.status !== "separated")
          : Array.isArray(body.fallbackEmployees) && body.fallbackEmployees.length > 0
          ? body.fallbackEmployees
          : [
              {
                empCode: "BRX-EMP-0001",
                name: "Workspace Staff",
                email: email || "staff@center.local",
                role: "Specialist",
                department: "Operations",
                officeName: "Main Center",
                monthlyBasic: 65000,
                assignedCampaigns: ["General Campaign"],
              },
            ];

      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;
      let totalEmployerCost = 0;
      const createdSlips: any[] = [];
      const newCampaignAllocs: any[] = [];
      const usedAdjIds = new Set<string>();

      for (let i = 0; i < activeEmps.length; i++) {
        const emp = activeEmps[i];
        const empCode = emp.empCode || emp.id || `EMP-${i + 1}`;
        const monthlyBasic = Number(emp.monthlyBasic ?? (emp.annualSalary ? Number(emp.annualSalary) / 12 : 65000));

        // Attendance handoff WITHOUT duplicate deductions:
        // If cycle exists, use exact payableDays / scheduledWorkingDays; never deduct LWP twice!
        const attSummary = targetCycle?.employeeSummaries?.find((s: any) => s.empCode === empCode);
        const hasCycleActivity =
          Boolean(body.cycleId) ||
          Boolean(
            attSummary &&
              Number(attSummary.presentDays || 0) +
                Number(attSummary.halfDays || 0) +
                Number(attSummary.approvedLeaveDays || 0) >
                0
          );
        const scheduledDays = hasCycleActivity && attSummary ? Number(attSummary.scheduledWorkingDays || 26) : 26;
        const payableDays = hasCycleActivity && attSummary ? Number(attSummary.payableDays ?? scheduledDays) : scheduledDays;
        const dailyRate = scheduledDays > 0 ? monthlyBasic / scheduledDays : 0;
        const earnedBasic = Number((dailyRate * payableDays).toFixed(2));
        const attendanceAdjustment = Number((monthlyBasic - earnedBasic).toFixed(2));

        const allowances = Number((earnedBasic * Number(body.allowancePct ?? 0.15)).toFixed(2));

        // Approved variable adjustments for this employee (only unapplied)
        const empAdjs = adjustments.filter(
          (a) => a.empCode === empCode && !a.appliedRunId && (a.status === "admin_approved" || a.status === "hr_reviewed")
        );
        let incentivesAndBonuses = 0;
        let approvedDeductions = 0;
        for (const a of empAdjs) {
          usedAdjIds.add(a.id);
          if (a.type === "deduction") approvedDeductions += Number(a.amount || 0);
          else incentivesAndBonuses += Number(a.amount || 0);
        }

        // Recover loan/advance installment ONLY if disbursed === true!
        const activeDisbursedLoan = loans.find(
          (l) => l.empCode === empCode && l.disbursed === true && Number(l.remainingBalance || 0) > 0
        );
        const loanDeduction = activeDisbursedLoan
          ? Math.min(Number(activeDisbursedLoan.monthlyInstallment || 0), Number(activeDisbursedLoan.remainingBalance || 0))
          : 0;

        const grossPay = Number((earnedBasic + allowances + incentivesAndBonuses).toFixed(2));
        const statutoryTax = Number((grossPay > 50000 ? (grossPay - 50000) * 0.05 : 0).toFixed(2));
        const totalEmpDeductions = Number((approvedDeductions + loanDeduction + statutoryTax).toFixed(2));
        const netPay = Math.max(0, Number((grossPay - totalEmpDeductions).toFixed(2)));
        // Employer cost separated strictly from employee net pay
        const employerStatutoryContribution = Number((earnedBasic * 0.05).toFixed(2));
        const employerTotalCost = Number((grossPay + employerStatutoryContribution).toFixed(2));

        totalGross += grossPay;
        totalDeductions += totalEmpDeductions;
        totalNet += netPay;
        totalEmployerCost += employerTotalCost;

        const slip = {
          id: `PS-${runId}-${i + 1}`,
          run_id: runId,
          emp_code: empCode,
          employee_name: emp.name,
          employeeEmail: emp.email || "",
          employee_role: emp.role || "Specialist",
          officeName: emp.officeName || "Main Center",
          department: emp.department || "Operations",
          scheduledDays,
          payableDays,
          monthlyContractBasic: monthlyBasic,
          base_salary: earnedBasic,
          attendanceAdjustment, // Audit display only; earnedBasic is already prorated (zero double deduction!)
          allowances,
          bonus_pay: incentivesAndBonuses,
          tax_deduction: statutoryTax,
          loan_deduction: loanDeduction,
          loanId: activeDisbursedLoan?.id || null,
          approved_deductions: approvedDeductions,
          employer_ctc: employerTotalCost,
          net_pay: netPay,
          amountPaid: 0,
          balanceUnpaid: netPay,
          payslipPublished: false,
          status: "unpaid", // unpaid | partial | paid
          currency,
          period,
          bank_account: emp.bankAccount || "Bank Transfer",
        };
        createdSlips.push(slip);

        // Allocate employer cost across employee's assigned campaigns for Campaign CPL/CPS/ROI
        const camps: string[] =
          Array.isArray(emp.assignedCampaigns) && emp.assignedCampaigns.length > 0
            ? emp.assignedCampaigns
            : ["Unallocated Operations"];
        const sharePerCamp = Number((employerTotalCost / camps.length).toFixed(2));
        for (const campName of camps) {
          newCampaignAllocs.push({
            id: `CALC-${runId}-${empCode}-${campName}`,
            runId,
            period,
            campaign: campName,
            officeName: emp.officeName || "Main Center",
            empCode,
            allocatedCost: sharePerCamp,
            currency,
          });
        }
      }

      const runObj = {
        id: runId,
        name: String(body.name || `Payroll Cycle (${period})`),
        period,
        cycleId: targetCycle?.id || null,
        paydayDeadline,
        currency,
        total_gross: Number(totalGross.toFixed(2)),
        total_deductions: Number(totalDeductions.toFixed(2)),
        total_net: Number(totalNet.toFixed(2)),
        total_employer_ctc: Number(totalEmployerCost.toFixed(2)),
        employee_count: createdSlips.length,
        workflowStage: "draft", // draft -> hr_finance_verified -> admin_approved -> paid -> closed
        payslipsPublished: false,
        locked: false,
        created_at: todayStr,
      };

      const nextAdjs = adjustments.map((a) => (usedAdjIds.has(a.id) ? { ...a, appliedRunId: runId } : a));

      await Promise.all([
        writeClusterCollection(clusterId, "payroll_runs", [runObj, ...runs], { ownerEmail: email }),
        writeClusterCollection(clusterId, "payroll_payslips", [...createdSlips, ...payslips], { ownerEmail: email }),
        writeClusterCollection(clusterId, "payroll_adjustments", nextAdjs, { ownerEmail: email }),
        writeClusterCollection(clusterId, "payroll_campaign_allocations", [...newCampaignAllocs, ...allocs], { ownerEmail: email }),
      ]);

      return NextResponse.json({
        success: true,
        run: runObj,
        payslips: createdSlips,
        campaignAllocations: newCampaignAllocs,
      });
    }

    // 4. Multi-Stage Verification, Admin Approval (Publishes Payslips), Partial/Unpaid Bank Batch & Close/Reopen
    if (
      action === "verify_run" ||
      action === "approve_run" ||
      action === "pay_batch_or_partial" ||
      action === "close_run" ||
      action === "reopen_run"
    ) {
      const [runs, payslips, loans, bills] = await Promise.all([
        readClusterCollection<any[]>(clusterId, "payroll_runs", []),
        readClusterCollection<any[]>(clusterId, "payroll_payslips", []),
        readClusterCollection<any[]>(clusterId, "payroll_loans", []),
        readClusterCollection<any[]>(clusterId, "accounting_bills", []),
      ]);

      const runId = String(body.runId || body.id || "");
      let unpaidBankBatchCsvRows: any[] = [];

      if (action === "verify_run") {
        const nextRuns = runs.map((r) =>
          r.id === runId ? { ...r, workflowStage: "hr_finance_verified", verifiedBy: email || "HR/Finance", verifiedAt: nowIso } : r
        );
        await writeClusterCollection(clusterId, "payroll_runs", nextRuns, { ownerEmail: email });
        return NextResponse.json({ success: true, runs: nextRuns });
      }

      if (action === "approve_run") {
        // Admin approves -> immediately publishes each employee's own payslip (even prior to bank transfer!)
        const nextRuns = runs.map((r) =>
          r.id === runId
            ? { ...r, workflowStage: "admin_approved", payslipsPublished: true, approvedBy: email || "Admin", approvedAt: nowIso }
            : r
        );
        const nextSlips = payslips.map((ps) =>
          ps.run_id === runId ? { ...ps, payslipPublished: true } : ps
        );
        await Promise.all([
          writeClusterCollection(clusterId, "payroll_runs", nextRuns, { ownerEmail: email }),
          writeClusterCollection(clusterId, "payroll_payslips", nextSlips, { ownerEmail: email }),
        ]);
        return NextResponse.json({ success: true, runs: nextRuns, payslips: nextSlips });
      }

      if (action === "pay_batch_or_partial") {
        // Supports partial payment on a single slip OR paying all remaining unpaid balances in the batch!
        const partialSlipId = body.payslipId || null;
        const partialAmt = Number(body.partialAmount || 0);
        let totalDisbursedNow = 0;
        let updatedLoans = [...loans];

        const nextSlips = payslips.map((ps) => {
          if (ps.run_id !== runId) return ps;
          if (partialSlipId && ps.id !== partialSlipId) return ps;

          const unpaidBefore = Number(ps.balanceUnpaid ?? ps.net_pay ?? 0);
          if (unpaidBefore <= 0) return ps;

          const payNow = partialSlipId && partialAmt > 0 ? Math.min(unpaidBefore, partialAmt) : unpaidBefore;
          const nextPaid = Number(((ps.amountPaid || 0) + payNow).toFixed(2));
          const nextUnpaid = Number(Math.max(0, (ps.net_pay || 0) - nextPaid).toFixed(2));
          totalDisbursedNow += payNow;

          unpaidBankBatchCsvRows.push({
            empCode: ps.emp_code,
            employeeName: ps.employee_name,
            bankAccount: ps.bank_account,
            amountPaidNow: payNow,
            remainingUnpaid: nextUnpaid,
            currency: ps.currency,
          });

          // Deduct loan balance once full slip is paid
          if (nextUnpaid === 0 && ps.loanId && (ps.loan_deduction || 0) > 0) {
            updatedLoans = updatedLoans.map((ln) => {
              if (ln.id !== ps.loanId) return ln;
              const rem = Math.max(0, Number(ln.remainingBalance || 0) - Number(ps.loan_deduction || 0));
              return { ...ln, remainingBalance: rem, status: rem === 0 ? "paid_off" : "disbursed" };
            });
          }

          return {
            ...ps,
            amountPaid: nextPaid,
            balanceUnpaid: nextUnpaid,
            status: nextUnpaid === 0 ? "paid" : "partial",
            payment_date: todayStr,
          };
        });

        const runRemainingUnpaid = nextSlips
          .filter((ps) => ps.run_id === runId)
          .reduce((s, ps) => s + Number(ps.balanceUnpaid || 0), 0);

        const nextRuns = runs.map((r) =>
          r.id === runId
            ? {
                ...r,
                workflowStage: runRemainingUnpaid === 0 ? "paid" : "partially_paid",
                status: runRemainingUnpaid === 0 ? "disbursed" : "processing",
              }
            : r
        );

        // Sync disbursed payroll tranche to Accounting Ledger
        if (totalDisbursedNow > 0) {
          const payrollBill = {
            id: `BILL-PAY-${Date.now().toString().slice(-5)}`,
            name: `BILL/PAYROLL/${runId}`,
            vendor: "Employee Payroll Disbursement",
            amount_total: Number(totalDisbursedNow.toFixed(2)),
            state: "Paid",
            category: "Payroll & Salaries",
            invoice_date: todayStr,
            created_at: nowIso,
          };
          await writeClusterCollection(clusterId, "accounting_bills", [payrollBill, ...bills], { ownerEmail: email });
        }

        await Promise.all([
          writeClusterCollection(clusterId, "payroll_runs", nextRuns, { ownerEmail: email }),
          writeClusterCollection(clusterId, "payroll_payslips", nextSlips, { ownerEmail: email }),
          writeClusterCollection(clusterId, "payroll_loans", updatedLoans, { ownerEmail: email }),
        ]);

        return NextResponse.json({
          success: true,
          disbursedAmount: Number(totalDisbursedNow.toFixed(2)),
          unpaidBankBatch: unpaidBankBatchCsvRows,
          runs: nextRuns,
          payslips: nextSlips,
          loans: updatedLoans,
        });
      }

      if (action === "close_run" || action === "reopen_run") {
        const isReopen = action === "reopen_run";
        if (isReopen && !String(body.auditReason || "").trim()) {
          return NextResponse.json(
            { success: false, error: "Audited reopen requires mandatory auditReason remarks." },
            { status: 400 }
          );
        }
        const nextRuns = runs.map((r) =>
          r.id === runId
            ? {
                ...r,
                locked: !isReopen,
                workflowStage: isReopen ? "reopened_audited" : "closed",
                reopenAuditReason: isReopen ? String(body.auditReason) : r.reopenAuditReason,
                closedAt: !isReopen ? nowIso : r.closedAt,
              }
            : r
        );
        await writeClusterCollection(clusterId, "payroll_runs", nextRuns, { ownerEmail: email });
        return NextResponse.json({ success: true, runs: nextRuns });
      }
    }

    return NextResponse.json({ success: false, error: `Unknown payroll action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Payroll error" }, { status: 500 });
  }
}
