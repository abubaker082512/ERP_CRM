import { TeamMember, DataScope } from "./teamTypes";
import { canViewRecord, getDefaultDataScopeForRole } from "./hierarchyUtils";
import { readClusterCollection } from "./tenantClusterDb";

export interface ViewerAccessContext {
  email: string;
  role: string;
  scope: DataScope;
  member?: TeamMember;
  isDeactivated: boolean;
  canViewSalaryAndSensitiveHR: boolean;
  canViewCommercialBuyerRates: boolean;
  canApproveAdminActions: boolean;
  canApproveHrActions: boolean;
  canApproveQaActions: boolean;
}

const SALARY_PRIVILEGED_ROLES = new Set([
  "owner",
  "admin",
  "super admin",
  "hr",
  "hr manager",
  "finance",
  "accountant",
  "payroll",
]);

const COMMERCIAL_RATE_ROLES = new Set([
  "owner",
  "admin",
  "super admin",
  "finance",
  "accountant",
  "bpo director",
  "campaign manager",
]);

const SENSITIVE_HR_FIELDS = [
  "annualSalary",
  "monthlyBasic",
  "proposedSalary",
  "base_salary",
  "baseSalary",
  "net_pay",
  "netPay",
  "employer_ctc",
  "bonus_pay",
  "loan_deduction",
  "tax_deduction",
  "bankName",
  "bankAccount",
  "bank_account",
  "iban",
  "ibanOrRouting",
  "taxId",
  "tax_id",
  "confidentialGrievances",
  "confidentialNotes",
  "ssnLast4",
];

const COMMERCIAL_BUYER_RATE_FIELDS = [
  "payoutRate",
  "cplRate",
  "cpaRate",
  "revSharePct",
  "commercialRate",
  "buyerPayout",
  "contractRates",
  "bonusSchedule",
];

/**
 * Resolves the authenticated viewer's role, 7-level hierarchy scope, and field-level permissions
 * against the isolated cluster's team_members roster.
 */
export async function resolveViewerAccess(
  clusterId: string,
  viewerEmail?: string,
  viewerRoleHint?: string
): Promise<{ ctx: ViewerAccessContext; members: TeamMember[] }> {
  const members = await readClusterCollection<TeamMember[]>(clusterId, "team_members", []);
  const cleanEmail = (viewerEmail || "").trim().toLowerCase();
  const matched = cleanEmail
    ? members.find((m) => (m.email || "").toLowerCase().trim() === cleanEmail)
    : undefined;

  const isDeactivated = matched?.status === "deactivated";
  const effectiveRole = matched?.role || viewerRoleHint || (members.length === 0 ? "Owner" : "Owner");
  const normRole = effectiveRole.toLowerCase().trim();
  const scope = matched?.dataScope || getDefaultDataScopeForRole(effectiveRole);

  const canApproveAdminActions = normRole === "owner" || normRole === "admin" || normRole === "super admin";
  const canApproveHrActions = canApproveAdminActions || normRole.includes("hr");
  const canApproveQaActions = canApproveAdminActions || normRole.includes("qa") || normRole.includes("supervisor");
  const canViewSalaryAndSensitiveHR =
    canApproveAdminActions || SALARY_PRIVILEGED_ROLES.has(normRole) || normRole.includes("hr") || normRole.includes("finance");
  const canViewCommercialBuyerRates =
    canApproveAdminActions || COMMERCIAL_RATE_ROLES.has(normRole) || normRole.includes("finance");

  return {
    members,
    ctx: {
      email: cleanEmail,
      role: effectiveRole,
      scope,
      member: matched,
      isDeactivated,
      canViewSalaryAndSensitiveHR,
      canViewCommercialBuyerRates,
      canApproveAdminActions,
      canApproveHrActions,
      canApproveQaActions,
    },
  };
}

/**
 * Strips salary, banking, confidential HR fields, and/or commercial buyer payout rates
 * when the viewer does not hold the required role privilege (unless viewing their own payslip/profile where permitted).
 */
export function maskSensitiveFields<T extends Record<string, any>>(
  record: T,
  ctx: ViewerAccessContext,
  options: { recordOwnerEmail?: string; allowSelfSalary?: boolean; maskCommercialRates?: boolean } = {}
): T {
  if (!record || typeof record !== "object") return record;
  const clone: Record<string, any> = { ...record };
  const isSelf =
    Boolean(ctx.email) &&
    Boolean(options.recordOwnerEmail) &&
    ctx.email === options.recordOwnerEmail!.toLowerCase().trim();

  if (!ctx.canViewSalaryAndSensitiveHR && !(isSelf && options.allowSelfSalary)) {
    for (const key of SENSITIVE_HR_FIELDS) {
      if (key in clone) {
        clone[key] = undefined;
      }
    }
    if (Array.isArray(clone.effectiveHistory)) {
      clone.effectiveHistory = clone.effectiveHistory.map((h: any) => ({
        ...h,
        monthlyBasic: undefined,
        annualSalary: undefined,
      }));
    }
    clone._salaryMasked = true;
  }

  if (options.maskCommercialRates && !ctx.canViewCommercialBuyerRates) {
    for (const key of COMMERCIAL_BUYER_RATE_FIELDS) {
      if (key in clone) {
        clone[key] = undefined;
      }
    }
    clone._commercialRatesMasked = true;
  }

  return clone as T;
}

/**
 * Filters a list of records by 7-level hierarchy visibility AND applies field-level masking.
 */
export function filterAndMaskCollection<T extends Record<string, any>>(
  items: T[],
  ctx: ViewerAccessContext,
  members: TeamMember[],
  getOwnerAndMeta: (item: T) => {
    email?: string;
    officeId?: string;
    officeName?: string;
    department?: string;
    teamName?: string;
  },
  maskOptions: { allowSelfSalary?: boolean; maskCommercialRates?: boolean } = {}
): T[] {
  if (ctx.isDeactivated) return [];
  return (Array.isArray(items) ? items : [])
    .filter((item) => {
      if (ctx.scope === "company" || ctx.scope === "multi_company") return true;
      const meta = getOwnerAndMeta(item);
      return canViewRecord(ctx.member, meta.email || "", members, meta);
    })
    .map((item) => {
      const meta = getOwnerAndMeta(item);
      return maskSensitiveFields(item, ctx, {
        recordOwnerEmail: meta.email,
        ...maskOptions,
      });
    });
}
