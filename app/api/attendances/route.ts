import { NextRequest, NextResponse } from "next/server";
import {
  resolveSafeClusterId,
  verifyClusterAccess,
  readClusterCollection,
  writeClusterCollection,
} from "@/lib/tenantClusterDb";
import { resolveViewerAccess, filterAndMaskCollection } from "@/lib/rbacGuard";

export const dynamic = "force-dynamic";

export interface ShiftRuleConfig {
  id: string;
  name: string;
  startTime: string; // e.g. "20:00" or "09:00"
  endTime: string;   // e.g. "05:00" or "18:00"
  isOvernight: boolean;
  graceMinutes: number;       // default 15
  halfDayThresholdHours: number; // default 4.5
  standardShiftHours: number; // default 9
  weeklyOffDays: number[];    // 0 = Sunday, 6 = Saturday
}

export interface BiometricAttendanceLog {
  id: string;
  empCode: string;
  biometricId: string;
  employeeName: string;
  employeeEmail?: string;
  officeName: string;
  department: string;
  shiftName: string;
  attributedShiftDate: string; // YYYY-MM-DD (Overnight punches after midnight attributed to shift start date!)
  punchInIso: string;
  punchOutIso: string | null;
  workedHours: number;
  extraHoursLogged: number; // Recorded for visibility; NO automatic overtime pay without approval
  lateMinutes: number;
  status: "present" | "late" | "half_day" | "absent" | "on_leave" | "holiday";
  source: "zkteco_sync" | "csv_import" | "kiosk" | "manual_approved";
  dedupKey: string;
}

export interface AttendanceCycleSummary {
  id: string;
  cycleLabel: string; // e.g. "2026-10-26 to 2026-11-25"
  startDate: string;
  endDate: string;
  closedBy: string;
  closedAt: string;
  locked: boolean;
  employeeSummaries: {
    empCode: string;
    employeeName: string;
    scheduledWorkingDays: number;
    presentDays: number;
    lateDays: number;
    halfDays: number;
    approvedLeaveDays: number;
    unpaidAbsentDays: number;
    payableDays: number;
    extraHoursLogged: number;
  }[];
}

const DEFAULT_SHIFTS: ShiftRuleConfig[] = [
  {
    id: "SHF-DAY",
    name: "Day Shift (09:00-18:00)",
    startTime: "09:00",
    endTime: "18:00",
    isOvernight: false,
    graceMinutes: 15,
    halfDayThresholdHours: 4.5,
    standardShiftHours: 9,
    weeklyOffDays: [0],
  },
  {
    id: "SHF-US-NIGHT",
    name: "Night Shift (20:00-05:00)",
    startTime: "20:00",
    endTime: "05:00",
    isOvernight: true,
    graceMinutes: 15,
    halfDayThresholdHours: 4.5,
    standardShiftHours: 9,
    weeklyOffDays: [0, 6],
  },
  {
    id: "SHF-UK-SWING",
    name: "UK/EU Swing (14:00-23:00)",
    startTime: "14:00",
    endTime: "23:00",
    isOvernight: false,
    graceMinutes: 15,
    halfDayThresholdHours: 4.5,
    standardShiftHours: 9,
    weeklyOffDays: [0],
  },
];

function evaluatePunchAgainstShift(
  punchInIso: string,
  punchOutIso: string | null,
  shift: ShiftRuleConfig
): {
  attributedShiftDate: string;
  workedHours: number;
  extraHoursLogged: number;
  lateMinutes: number;
  status: "present" | "late" | "half_day";
} {
  const inDate = new Date(punchInIso);
  let attributedDateObj = new Date(inDate);

  // Overnight shift rule: if shift starts in evening (e.g. 20:00) and employee punches in slightly after midnight (00:00 - 07:59),
  // attribute consistently to the previous calendar day's shift start date!
  const inHour = inDate.getUTCHours();
  const [shiftStartH, shiftStartM] = shift.startTime.split(":").map((n) => Number(n) || 0);
  if (shift.isOvernight && inHour < 8 && shiftStartH >= 17) {
    attributedDateObj = new Date(inDate.getTime() - 86400000);
  }
  const attributedShiftDate = attributedDateObj.toISOString().slice(0, 10);

  const scheduledStart = new Date(`${attributedShiftDate}T${shift.startTime}:00.000Z`);
  const diffMin = Math.max(0, Math.round((inDate.getTime() - scheduledStart.getTime()) / 60000));
  const lateMinutes = diffMin > shift.graceMinutes ? diffMin : 0;

  let workedHours = shift.standardShiftHours;
  if (punchOutIso) {
    const outDate = new Date(punchOutIso);
    let rawHours = (outDate.getTime() - inDate.getTime()) / 3600000;
    if (rawHours < 0) rawHours += 24;
    workedHours = Number(Math.max(0, rawHours).toFixed(2));
  }

  const extraHoursLogged = Number(Math.max(0, workedHours - shift.standardShiftHours).toFixed(2));
  const status: "present" | "late" | "half_day" =
    workedHours > 0 && workedHours < shift.halfDayThresholdHours
      ? "half_day"
      : lateMinutes > 0
      ? "late"
      : "present";

  return { attributedShiftDate, workedHours, extraHoursLogged, lateMinutes, status };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCompanyId = searchParams.get("company_id") || searchParams.get("cluster_id");
  const email = (searchParams.get("email") || "").trim().toLowerCase() || undefined;

  if (!rawCompanyId && !email) {
    return NextResponse.json({
      success: true,
      logs: [],
      devices: [],
      shifts: DEFAULT_SHIFTS,
      corrections: [],
      closedCycles: [],
    });
  }

  const clusterId = resolveSafeClusterId(rawCompanyId, email);
  const access = await verifyClusterAccess(clusterId, email);
  if (!access.allowed) {
    return NextResponse.json({ success: false, error: access.reason || "Access denied" }, { status: 403 });
  }

  const viewerEmail = (searchParams.get("viewer_email") || email || "").trim().toLowerCase() || undefined;
  const viewerRole = searchParams.get("viewer_role") || undefined;
  const { ctx, members } = await resolveViewerAccess(clusterId, viewerEmail, viewerRole);
  if (ctx.isDeactivated) {
    return NextResponse.json({ success: false, error: "DEACTIVATED_ACCOUNT" }, { status: 403 });
  }

  const [logs, devices, shiftsRaw, corrections, closedCycles] = await Promise.all([
    readClusterCollection<BiometricAttendanceLog[]>(clusterId, "attendance_logs", []),
    readClusterCollection<any[]>(clusterId, "attendance_devices", []),
    readClusterCollection<ShiftRuleConfig[] | null>(clusterId, "attendance_shifts", null),
    readClusterCollection<any[]>(clusterId, "attendance_corrections", []),
    readClusterCollection<AttendanceCycleSummary[]>(clusterId, "attendance_closed_cycles", []),
  ]);

  const visibleLogs = filterAndMaskCollection(logs, ctx, members, (l) => ({
    email: l.employeeEmail,
    officeName: l.officeName,
    department: l.department,
  }));

  const visibleCorrections = filterAndMaskCollection(corrections, ctx, members, (c) => ({
    email: c.employeeEmail,
    officeName: c.officeName,
    department: c.department,
  }));

  return NextResponse.json(
    {
      success: true,
      clusterId,
      viewerScope: ctx.scope,
      logs: visibleLogs,
      devices: ctx.canApproveHrActions ? devices : [],
      shifts: Array.isArray(shiftsRaw) && shiftsRaw.length > 0 ? shiftsRaw : DEFAULT_SHIFTS,
      corrections: visibleCorrections,
      closedCycles: ctx.canViewSalaryAndSensitiveHR ? closedCycles : [],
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

    const action = body.action || "sync_punches";
    const nowIso = new Date().toISOString();

    const shiftsRaw = await readClusterCollection<ShiftRuleConfig[] | null>(clusterId, "attendance_shifts", null);
    const shifts = Array.isArray(shiftsRaw) && shiftsRaw.length > 0 ? shiftsRaw : DEFAULT_SHIFTS;

    // 1. Save Devices or Shift Rules
    if (action === "save_devices") {
      await writeClusterCollection(clusterId, "attendance_devices", body.devices || [], { ownerEmail: email });
      return NextResponse.json({ success: true, devices: body.devices || [] });
    }

    if (action === "save_shifts") {
      await writeClusterCollection(clusterId, "attendance_shifts", body.shifts || DEFAULT_SHIFTS, { ownerEmail: email });
      return NextResponse.json({ success: true, shifts: body.shifts || DEFAULT_SHIFTS });
    }

    // 2. ZKTeco Biometric / CSV Punch Timestamp Synchronization (No fingerprint templates stored)
    if (action === "sync_punches") {
      const existingLogs = await readClusterCollection<BiometricAttendanceLog[]>(clusterId, "attendance_logs", []);
      const hrEmps = await readClusterCollection<any[]>(clusterId, "hr_employees_master", []);
      const teamMembers = await readClusterCollection<any[]>(clusterId, "team_members", []);

      const incomingPunches: any[] = Array.isArray(body.punches) ? body.punches : [body];
      const existingKeys = new Set(existingLogs.map((l) => l.dedupKey));
      const added: BiometricAttendanceLog[] = [];

      for (const p of incomingPunches) {
        const bioId = String(p.biometricId || p.deviceEmpId || "").trim();
        const empMatch =
          hrEmps.find((e) => e.biometricId === bioId || e.empCode === p.empCode || e.name === p.employeeName) ||
          teamMembers.find((m) => m.biometricId === bioId || m.empCode === p.empCode || m.name === p.employeeName);

        const empCode = String(p.empCode || empMatch?.empCode || empMatch?.id || `EMP-${bioId || "001"}`);
        const empName = String(p.employeeName || empMatch?.name || `Staff (${bioId})`);
        const shiftName = String(p.shiftName || empMatch?.shiftName || shifts[0].name);
        const shiftCfg =
          shifts.find((s) => s.name.toLowerCase() === shiftName.toLowerCase()) ||
          (shiftName.toLowerCase().includes("night") ? shifts[1] : shifts[0]);

        const punchInIso = String(p.punchInIso || p.check_in || nowIso);
        const punchOutIso = p.punchOutIso || p.check_out || null;
        const dedupKey = `${empCode}::${punchInIso}`;
        if (existingKeys.has(dedupKey)) continue;

        const evalRes = evaluatePunchAgainstShift(punchInIso, punchOutIso, shiftCfg);
        const logEntry: BiometricAttendanceLog = {
          id: `ATT-${Date.now()}-${added.length + 1}`,
          empCode,
          biometricId: bioId || empCode,
          employeeName: empName,
          employeeEmail: empMatch?.email || p.employeeEmail,
          officeName: String(p.officeName || empMatch?.officeName || "Main Center"),
          department: String(p.department || empMatch?.department || "Operations"),
          shiftName: shiftCfg.name,
          attributedShiftDate: evalRes.attributedShiftDate,
          punchInIso,
          punchOutIso,
          workedHours: evalRes.workedHours,
          extraHoursLogged: evalRes.extraHoursLogged,
          lateMinutes: evalRes.lateMinutes,
          status: p.status || evalRes.status,
          source: p.source || "zkteco_sync",
          dedupKey,
        };
        existingKeys.add(dedupKey);
        added.push(logEntry);
      }

      const merged = [...added, ...existingLogs];
      await writeClusterCollection(clusterId, "attendance_logs", merged, { ownerEmail: email });
      return NextResponse.json({
        success: true,
        syncedCount: added.length,
        deduplicatedCount: incomingPunches.length - added.length,
        logs: merged,
      });
    }

    // 2b. Kiosk Check-Out (updates existing open attendance log with punchOutIso & workedHours)
    if (action === "kiosk_checkout") {
      const existingLogs = await readClusterCollection<BiometricAttendanceLog[]>(clusterId, "attendance_logs", []);
      const logId = String(body.logId || "");
      const empCode = String(body.empCode || "");
      const punchOutIso = String(body.punchOutIso || nowIso);

      let updatedLog: BiometricAttendanceLog | null = null;
      const updatedLogs = existingLogs.map((l) => {
        const matches = (logId && l.id === logId) || (!logId && empCode && l.empCode === empCode && !l.punchOutIso);
        if (!matches) return l;
        const shiftCfg = shifts.find((s) => s.name.toLowerCase() === (l.shiftName || "").toLowerCase()) || shifts[0];
        const evalRes = evaluatePunchAgainstShift(l.punchInIso, punchOutIso, shiftCfg);
        updatedLog = {
          ...l,
          punchOutIso,
          workedHours: evalRes.workedHours,
          extraHoursLogged: evalRes.extraHoursLogged,
          status: evalRes.status === "half_day" ? "half_day" : l.status,
        };
        return updatedLog;
      });

      await writeClusterCollection(clusterId, "attendance_logs", updatedLogs, { ownerEmail: email });
      return NextResponse.json({ success: true, log: updatedLog, logs: updatedLogs });
    }

    // 3. Attendance Correction Request -> HR Approval (Audited even after cycle close)
    if (action === "request_correction" || action === "approve_correction") {
      const corrections = await readClusterCollection<any[]>(clusterId, "attendance_corrections", []);
      const closedCycles = await readClusterCollection<AttendanceCycleSummary[]>(clusterId, "attendance_closed_cycles", []);

      if (action === "request_correction") {
        const dateStr = String(body.attributedShiftDate || nowIso.slice(0, 10));
        const inLockedCycle = closedCycles.some((c) => c.locked && dateStr >= c.startDate && dateStr <= c.endDate);
        const corr = {
          id: `ACOR-${Date.now().toString().slice(-6)}`,
          logId: body.logId || null,
          empCode: String(body.empCode || "EMP-0001"),
          employeeName: String(body.employeeName || "Employee"),
          attributedShiftDate: dateStr,
          requestedPunchIn: String(body.requestedPunchIn || ""),
          requestedPunchOut: String(body.requestedPunchOut || ""),
          reason: String(body.reason || "Missed ZKTeco punch"),
          postCloseAuditRequired: inLockedCycle,
          status: "pending_hr",
          createdAt: nowIso,
        };
        const next = [corr, ...corrections];
        await writeClusterCollection(clusterId, "attendance_corrections", next, { ownerEmail: email });
        return NextResponse.json({ success: true, correction: corr, corrections: next });
      } else {
        const logs = await readClusterCollection<BiometricAttendanceLog[]>(clusterId, "attendance_logs", []);
        let updatedLogs = [...logs];

        const nextCorr = corrections.map((c) => {
          if (c.id !== body.id) return c;
          const approved = body.decision !== "rejected";
          if (approved && c.logId) {
            updatedLogs = updatedLogs.map((l) =>
              l.id === c.logId
                ? { ...l, status: "present", lateMinutes: 0, source: "manual_approved" }
                : l
            );
          }
          return {
            ...c,
            status: approved ? "hr_approved" : "rejected",
            approvedBy: body.approverEmail || email || "HR",
            auditRemarks: String(body.auditRemarks || "Approved attendance adjustment"),
            decidedAt: nowIso,
          };
        });

        await Promise.all([
          writeClusterCollection(clusterId, "attendance_corrections", nextCorr, { ownerEmail: email }),
          writeClusterCollection(clusterId, "attendance_logs", updatedLogs, { ownerEmail: email }),
        ]);
        return NextResponse.json({ success: true, corrections: nextCorr, logs: updatedLogs });
      }
    }

    // 4. Close Attendance Cycle (e.g. 26th-to-25th or 1st-to-30th) & Generate Payroll Handoff Packet
    if (action === "close_cycle") {
      const startDate = String(body.startDate || "2026-10-26");
      const endDate = String(body.endDate || "2026-11-25");
      const scheduledWorkingDays = Math.max(1, Number(body.scheduledWorkingDays || 26));

      const [logs, leaves, hrEmps, closedCycles] = await Promise.all([
        readClusterCollection<BiometricAttendanceLog[]>(clusterId, "attendance_logs", []),
        readClusterCollection<any[]>(clusterId, "hr_leaves", []),
        readClusterCollection<any[]>(clusterId, "hr_employees_master", []),
        readClusterCollection<AttendanceCycleSummary[]>(clusterId, "attendance_closed_cycles", []),
      ]);

      const cycleLogs = logs.filter(
        (l) => l.attributedShiftDate >= startDate && l.attributedShiftDate <= endDate
      );

      // Unique employees across HR master & logs
      const empMap = new Map<string, { empCode: string; employeeName: string }>();
      for (const e of hrEmps) {
        if (e.status !== "separated") empMap.set(e.empCode, { empCode: e.empCode, employeeName: e.name });
      }
      for (const l of cycleLogs) {
        if (!empMap.has(l.empCode)) empMap.set(l.empCode, { empCode: l.empCode, employeeName: l.employeeName });
      }

      const summaries = Array.from(empMap.values()).map((emp) => {
        // Deduplicate by attributedShiftDate per employee so an employee is NEVER double-counted or double-deducted!
        const byDay = new Map<string, BiometricAttendanceLog>();
        for (const l of cycleLogs.filter((x) => x.empCode === emp.empCode)) {
          if (!byDay.has(l.attributedShiftDate)) byDay.set(l.attributedShiftDate, l);
        }

        let presentDays = 0;
        let lateDays = 0;
        let halfDays = 0;
        let extraHoursLogged = 0;

        for (const dayLog of byDay.values()) {
          extraHoursLogged += dayLog.extraHoursLogged || 0;
          if (dayLog.status === "half_day") {
            halfDays += 1;
          } else if (dayLog.status === "late") {
            presentDays += 1;
            lateDays += 1;
          } else if (dayLog.status === "present" || dayLog.status === "holiday") {
            presentDays += 1;
          }
        }

        const approvedLeaveDays = leaves
          .filter(
            (lv) =>
              lv.empCode === emp.empCode &&
              lv.status === "hr_approved" &&
              lv.leaveType !== "Unpaid (LWP)" &&
              lv.startDate >= startDate &&
              lv.startDate <= endDate
          )
          .reduce((s, lv) => s + Number(lv.days || 0), 0);

        // Policy: 3 unexcused lates = 0.5 day deduction (configurable), half_day = 0.5 day credit, never double-deducted
        const latePenaltyDays = Number(body.latePenaltyPer3 ?? 0.5) * Math.floor(lateDays / 3);
        const rawCredited = presentDays + halfDays * 0.5 + approvedLeaveDays;
        const effectiveAttended = Math.min(scheduledWorkingDays, rawCredited);
        const unpaidAbsentDays = Math.max(0, Number((scheduledWorkingDays - effectiveAttended + latePenaltyDays).toFixed(2)));
        const payableDays = Math.max(0, Number((scheduledWorkingDays - unpaidAbsentDays).toFixed(2)));

        return {
          empCode: emp.empCode,
          employeeName: emp.employeeName,
          scheduledWorkingDays,
          presentDays,
          lateDays,
          halfDays,
          approvedLeaveDays,
          unpaidAbsentDays,
          payableDays,
          extraHoursLogged: Number(extraHoursLogged.toFixed(2)),
        };
      });

      const summaryObj: AttendanceCycleSummary = {
        id: `CYC-${startDate}-${endDate}`,
        cycleLabel: `${startDate} to ${endDate}`,
        startDate,
        endDate,
        closedBy: email || "HR Manager",
        closedAt: nowIso,
        locked: true,
        employeeSummaries: summaries,
      };

      const nextCycles = [summaryObj, ...closedCycles.filter((c) => c.id !== summaryObj.id)];
      await writeClusterCollection(clusterId, "attendance_closed_cycles", nextCycles, { ownerEmail: email });
      return NextResponse.json({ success: true, cycle: summaryObj, closedCycles: nextCycles });
    }

    return NextResponse.json({ success: false, error: `Unknown attendance action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Attendance error" }, { status: 500 });
  }
}
