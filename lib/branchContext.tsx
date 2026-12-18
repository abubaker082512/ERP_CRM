"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { GlobalIndustryId, GLOBAL_INDUSTRIES, getIndustryById, IndustryArchetype } from "./industryTaxonomy";

export type BranchSharingRules = {
  shareEmployees: boolean;
  shareCustomers: boolean;
  shareInventory: boolean;
  shareAccounting: boolean;
  shareVendors: boolean;
};

export type BusinessBranch = {
  id: string;
  name: string;
  code: string;
  industryId: GlobalIndustryId;
  subSector: string;
  operationMode: string;
  location: string;
  currency: string;
  enabledModules: string[];
  modules?: string[];
  sharingRules: BranchSharingRules;
  createdAt: string;
  isPrimary: boolean;
  ownerId?: string;
  accountType?: "individual" | "company";
  entityType?: "individual" | "company";
};

export type UserPlanType = "free" | "leadspool" | "standard" | "premium";

export const MODULE_NAME_TO_HREF: Record<string, string> = {
  "Accounting": "/accounting",
  "Accounting & Finance": "/accounting",
  "CRM": "/crm",
  "CRM & Pipelines": "/crm",
  "Contacts": "/contacts",
  "Contacts & Clients": "/contacts",
  "Sales": "/sales",
  "Sales & Invoicing": "/sales",
  "Inventory": "/inventory",
  "Inventory Management": "/inventory",
  "Point of Sale": "/pos",
  "Point of Sale (POS)": "/pos",
  "Purchase": "/purchase",
  "Purchase & Vendors": "/purchase",
  "Project": "/project",
  "Project Management": "/project",
  "Timesheets": "/timesheets",
  "Planning": "/planning",
  "Manufacturing": "/manufacturing",
  "Employees": "/employees",
  "Payroll": "/payroll",
  "Attendances": "/attendances",
  "Recruitment": "/recruitment",
  "Contracts": "/employees/contracts",
  "Helpdesk": "/helpdesk",
  "Documents": "/documents",
  "Docs (Word)": "/documents",
  "Spreadsheets": "/spreadsheets",
  "Sheets (Excel)": "/spreadsheets",
  "Slides & Decks": "/slides",
  "Slides (PPT)": "/slides",
  "Slides (PowerPoint)": "/slides",
  "Migration Hub": "/migration",
  "Knowledge": "/knowledge",
  "Discuss": "/discuss",
  "Surveys": "/surveys",
  "Sign": "/sign",
  "Barcode": "/barcode",
  "Calendar": "/calendar",
  "Appointments": "/appointments",
  "To Do": "/todo",
  "To do": "/todo",
  "Team": "/team",
  "Call Center": "/call-center",
  "Buyer Portal": "/buyer-portal",
  "Public Forms": "/forms",
  "Dashboards": "/dashboard",
  "Website": "/website",
  "eCommerce": "/shop",
  "Club Hub": "/club",
  "NGOs & Grants": "/ngos",
  "Vehicle Jobs": "/automotive",
  "Properties": "/real-estate",
  "Education": "/education",
  "Meet": "/meet",
  "Reports": "/reports"
};

export const HREF_TO_MODULE_NAME: Record<string, string> = Object.entries(MODULE_NAME_TO_HREF).reduce(
  (acc, [name, href]) => {
    if (!acc[href]) acc[href] = name;
    return acc;
  },
  {} as Record<string, string>
);

export function normalizeModuleHref(modOrHref: string): string {
  if (!modOrHref) return "";
  if (modOrHref.startsWith("/")) return modOrHref;
  return MODULE_NAME_TO_HREF[modOrHref] || `/${modOrHref.toLowerCase().replace(/\s+/g, "-")}`;
}

const SUPER_ADMIN_EMAILS = [
  "admin@beraxis.online",
  "admin2@erp-crm.com",
  "abubaker@beraxis.online",
  "abubaker@galaxy.com"
];

export function getCurrencySymbol(currencyStr?: string): string {
  const raw = (currencyStr || "USD").toUpperCase().trim();
  if (raw.includes("PKR")) return "Rs ";
  if (raw.includes("INR")) return "₹";
  if (raw.includes("EUR")) return "€";
  if (raw.includes("GBP")) return "£";
  if (raw.includes("JPY") || raw.includes("CNY")) return "¥";
  if (raw.includes("AED")) return "AED ";
  if (raw.includes("SAR")) return "SAR ";
  if (raw.includes("QAR")) return "QAR ";
  if (raw.includes("KWD")) return "KWD ";
  if (raw.includes("BHD")) return "BHD ";
  if (raw.includes("OMR")) return "OMR ";
  if (raw.includes("CAD")) return "CA$";
  if (raw.includes("AUD")) return "A$";
  if (raw.includes("SGD")) return "S$";
  if (raw.includes("CHF")) return "CHF ";
  if (raw.includes("TRY")) return "₺";
  if (raw.includes("BRL")) return "R$";
  if (raw.includes("ZAR")) return "R ";
  if (raw.includes("NGN")) return "₦";
  if (raw.includes("MYR")) return "RM ";
  if (raw.includes("IDR")) return "Rp ";
  if (raw.includes("PHP")) return "₱";
  if (raw.includes("THB")) return "฿";
  if (raw.includes("KRW")) return "₩";
  if (raw.includes("BDT")) return "৳";
  if (raw.includes("USD") || raw === "$") return "$";
  const code = raw.split(/\s+/).pop() || "USD";
  return code.length <= 4 ? `${code} ` : "$";
}

export type BranchContextType = {
  branches: BusinessBranch[];
  activeBranch: BusinessBranch | null;
  activeIndustry: IndustryArchetype;
  hasSelectedIndustry: boolean;
  userPlan: UserPlanType;
  planTier: UserPlanType;
  isFreePlan: boolean;
  freeSelectedApp: string;
  freePlanModule: string;
  accountType: "individual" | "company";
  currentUserKey: string;
  userEmail: string;
  currencySymbol: string;
  formatMoney: (amount: number) => string;
  setUserPlan: (plan: UserPlanType) => void;
  setFreeSelectedApp: (appHref: string) => void;
  setActiveBranchId: (id: string) => void;
  createBranch: (newBranch: Omit<BusinessBranch, "id" | "createdAt">) => BusinessBranch;
  updateBranch: (id: string, updates: Partial<BusinessBranch>) => void;
  deleteBranch: (id: string) => void;
  resetToIndustrySelection: () => void;
  toggleModuleForActiveBranch: (moduleHref: string) => void;
  isModuleActive: (moduleHref: string) => boolean;
  isModuleEnabled: (moduleHref: string) => boolean;
  isLeadPoolUnlocked: () => boolean;
  hasLeadsPoolAccess: boolean;
  getEntityStorageKey: (resourceType: string) => string;
  refreshUserContext: () => void;
};

const BranchContext = createContext<BranchContextType | undefined>(undefined);

function getLoggedInUserInfo(): {
  userKey: string;
  email: string;
  isSuperAdmin: boolean;
  accountType: "individual" | "company";
  subscriptionStatus: string;
  companyName: string;
} {
  if (typeof window === "undefined") {
    return {
      userKey: "guest",
      email: "",
      isSuperAdmin: false,
      accountType: "individual",
      subscriptionStatus: "free",
      companyName: ""
    };
  }
  try {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const u = JSON.parse(userStr);
      const email = (u.email || "").toLowerCase().trim();
      const id = (u.id || email || "guest").toString().toLowerCase().trim();
      const isSuperAdmin =
        SUPER_ADMIN_EMAILS.includes(email) ||
        Boolean(u.is_super_admin) ||
        u.role === "super_admin";
      const accountType =
        (u.account_type || u.user_metadata?.account_type || "individual") === "company"
          ? "company"
          : "individual";
      const subscriptionStatus =
        u.tenant?.subscription_status || u.subscription_status || u.plan || "free";
      const companyName =
        u.company_name || u.user_metadata?.company_name || u.tenant?.name || "";
      return {
        userKey: id,
        email,
        isSuperAdmin,
        accountType,
        subscriptionStatus,
        companyName
      };
    }
  } catch {}
  return {
    userKey: "guest",
    email: "",
    isSuperAdmin: false,
    accountType: "individual",
    subscriptionStatus: "free",
    companyName: ""
  };
}

export function BranchProvider({ children }: { children: React.ReactNode }) {
  const [branches, setBranches] = useState<BusinessBranch[]>([]);
  const [activeBranchId, setActiveBranchIdState] = useState<string | null>(null);
  const [currentUserKey, setCurrentUserKey] = useState<string>("guest");
  const [userEmail, setUserEmail] = useState<string>("");
  const [accountType, setAccountType] = useState<"individual" | "company">("individual");
  const [userPlan, setUserPlanState] = useState<UserPlanType>("free");
  const [freeSelectedApp, setFreeSelectedAppState] = useState<string>("");

  const loadUserScopedContext = useCallback(() => {
    try {
      const info = getLoggedInUserInfo();
      const uKey = info.userKey;
      setCurrentUserKey(uKey);
      setUserEmail(info.email || "");
      setAccountType(info.accountType);

      if (uKey === "guest") {
        setBranches([]);
        setActiveBranchIdState(null);
        setUserPlanState("free");
        setFreeSelectedAppState("");
        return;
      }

      // 1. Determine User Plan (Super Admin gets premium; paid active gets standard/premium; otherwise check saved plan or default to free)
      const savedPlan = localStorage.getItem(`beraxis_plan_${uKey}`) as UserPlanType | null;
      let resolvedPlan: UserPlanType = "free";
      if (info.isSuperAdmin) {
        resolvedPlan = "premium";
      } else if (info.subscriptionStatus === "leadspool" || savedPlan === "leadspool") {
        resolvedPlan = "leadspool";
      } else if (info.subscriptionStatus === "active" || info.subscriptionStatus === "pro" || info.subscriptionStatus === "standard") {
        resolvedPlan = savedPlan === "premium" ? "premium" : "standard";
      } else if (savedPlan && ["free", "leadspool", "standard", "premium"].includes(savedPlan)) {
        resolvedPlan = savedPlan;
      } else {
        resolvedPlan = "free";
      }
      setUserPlanState(resolvedPlan);

      // 2. Determine Free Selected App (for Free Plan users)
      const savedFreeApp = localStorage.getItem(`beraxis_free_app_${uKey}`);
      const legacySelectedMod = localStorage.getItem("selectedModule");
      let resolvedFreeApp = "";
      if (savedFreeApp) {
        resolvedFreeApp = normalizeModuleHref(savedFreeApp);
      } else if (legacySelectedMod) {
        resolvedFreeApp = normalizeModuleHref(legacySelectedMod);
      }
      // Never allow Leads Pool or Settings as the 1 chosen major app
      if (
        resolvedFreeApp === "/crm/leads-pool" ||
        resolvedFreeApp === "/crm/lead-bank" ||
        resolvedFreeApp === "/leads-pool" ||
        resolvedFreeApp === "/lead-pool" ||
        resolvedFreeApp === "/settings"
      ) {
        resolvedFreeApp = "";
      }
      setFreeSelectedAppState(resolvedFreeApp);

      // 3. Load strictly user-isolated branches
      const branchesKey = `beraxis_branches_${uKey}`;
      const activeIdKey = `beraxis_active_branch_id_${uKey}`;
      const savedBranchesStr = localStorage.getItem(branchesKey);

      if (savedBranchesStr) {
        const parsed = JSON.parse(savedBranchesStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Auto-backfill newly shipped default modules (e.g. /buyer-portal, /employees, /accounting) onto already-created paid industry branches
          let migrated = false;
          const upgradedBranches = parsed.map((b: BusinessBranch) => {
            if (resolvedPlan !== "free" && b.industryId) {
              const indDef = getIndustryById(b.industryId);
              if (indDef?.defaultModules?.length) {
                const currentSet = new Set(b.enabledModules || []);
                const missing = indDef.defaultModules.filter((m) => !currentSet.has(m));
                if (missing.length > 0) {
                  migrated = true;
                  return { ...b, enabledModules: [...(b.enabledModules || []), ...missing] };
                }
              }
            }
            return b;
          });
          if (migrated) {
            try {
              localStorage.setItem(branchesKey, JSON.stringify(upgradedBranches));
            } catch {}
          }
          setBranches(upgradedBranches);
          const savedActiveId = localStorage.getItem(activeIdKey);
          const chosenId =
            savedActiveId && upgradedBranches.some((b: BusinessBranch) => b.id === savedActiveId)
              ? savedActiveId
              : upgradedBranches[0].id;
          setActiveBranchIdState(chosenId);
          localStorage.setItem("beraxis_active_branch_id", chosenId);
          return;
        }
      }

      // Fresh user has NO branches yet -> triggers Industry & Company Onboarding!
      setBranches([]);
      setActiveBranchIdState(null);
      localStorage.removeItem("beraxis_active_branch_id");
    } catch {
      setBranches([]);
      setActiveBranchIdState(null);
    }
  }, []);

  useEffect(() => {
    const syncLivePlan = async () => {
      const info = getLoggedInUserInfo();
      if (!info.email || info.isSuperAdmin) return;
      try {
        const res = await fetch(`/api/auth/plan?email=${encodeURIComponent(info.email)}&t=${Date.now()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          const tier = data?.resolved_tier as UserPlanType | undefined;
          if (tier && ["free", "leadspool", "standard", "premium"].includes(tier)) {
            setUserPlanState(tier);
            try {
              localStorage.setItem(`beraxis_plan_${info.userKey}`, tier);
            } catch {}
          }

          // Sync Super Admin-updated user metadata (seats, industry_id, industry_name, company_name)
          try {
            const rawUser = localStorage.getItem("user");
            if (rawUser) {
              const parsedUser = JSON.parse(rawUser);
              let userChanged = false;
              if (data?.plan && parsedUser.plan !== data.plan) {
                parsedUser.plan = data.plan;
                userChanged = true;
              }
              if (data?.seats !== undefined && parsedUser.seats !== Number(data.seats)) {
                parsedUser.seats = Number(data.seats);
                userChanged = true;
              }
              if (data?.industry_id && parsedUser.industry_id !== data.industry_id) {
                parsedUser.industry_id = data.industry_id;
                parsedUser.industry_name = data.industry_name || data.industry_id;
                userChanged = true;
              }
              if (data?.company_name && parsedUser.company_name !== data.company_name) {
                parsedUser.company_name = data.company_name;
                userChanged = true;
              }
              if (data?.role && parsedUser.role !== data.role) {
                parsedUser.role = data.role;
                userChanged = true;
              }
              if (Array.isArray(data?.allowed_modules)) {
                parsedUser.allowed_modules = data.allowed_modules;
                userChanged = true;
              }
              if (data?.phone && parsedUser.phone !== data.phone) {
                parsedUser.phone = data.phone;
                userChanged = true;
              }
              if (userChanged) {
                localStorage.setItem("user", JSON.stringify(parsedUser));
                window.dispatchEvent(new Event("beraxis_auth_changed"));
              }
            }
          } catch {}

          // Sync seat quota into localStorage so /team immediately reflects Super Admin seat updates
          if (data?.seats !== undefined && !Number.isNaN(Number(data.seats))) {
            try {
              const nextSeats = Math.max(1, Number(data.seats));
              const activeId = localStorage.getItem(`beraxis_active_branch_id_${info.userKey}`) || localStorage.getItem("beraxis_active_branch_id") || "CMP-001";
              const qKey = `beraxis_branch_${activeId}_team_quota`;
              localStorage.setItem(qKey, JSON.stringify({ totalSeats: nextSeats, planName: data.plan || "Custom Enterprise Plan" }));
            } catch {}
          }

          // Sync industry change from Super Admin into the user's primary workspace
          if (data?.industry_id) {
            try {
              const serverIndKey = `beraxis_server_industry_${info.userKey}`;
              const lastServerInd = localStorage.getItem(serverIndKey);
              const branchesKey = `beraxis_branches_${info.userKey}`;
              const rawBranches = localStorage.getItem(branchesKey);
              if (rawBranches) {
                const parsedBranches: BusinessBranch[] = JSON.parse(rawBranches);
                if (Array.isArray(parsedBranches) && parsedBranches.length > 0 && lastServerInd !== data.industry_id) {
                  const targetInd = getIndustryById(data.industry_id);
                  if (targetInd && targetInd.id === data.industry_id) {
                    const updatedBranches = parsedBranches.map((b, idx) => {
                      if (idx === 0 || b.isPrimary) {
                        const mergedModules = Array.from(new Set([...(b.enabledModules || []), ...(targetInd.defaultModules || [])]));
                        return {
                          ...b,
                          industryId: targetInd.id,
                          subSector: targetInd.subSectors[0] || b.subSector,
                          enabledModules: mergedModules,
                        };
                      }
                      return b;
                    });
                    localStorage.setItem(branchesKey, JSON.stringify(updatedBranches));
                    localStorage.setItem(serverIndKey, data.industry_id);
                    loadUserScopedContext();
                  }
                }
              }
            } catch {}
          }
        }
      } catch {}
    };

    const CLOUD_SYNC_PREFIXES = [
      "accounting_invoices",
      "accounting_bills",
      "accounting_entries",
      "accounting_coa",
      "hr_employees",
      "payroll_hr_employees",
      "payroll_runs",
      "payroll_leaves",
      "payroll_variable_entries",
      "employees",
      "attendances",
      "team_members",
      "helpdesk_tickets",
      "mrp_orders",
      "mrp_boms",
      "mrp_work_orders",
      "projects_list",
      "crm_leads",
      "crm_stages",
      "crm_custom_cols",
      "call_center_leads",
      "call_center_campaigns",
      "public_forms_list",
      "pos_orders",
      "pos_products",
      "kds_orders",
      "sales_orders",
      "sales_quotations",
      "purchase_orders",
      "purchase_rfqs",
      "inventory_products",
      "inventory_warehouses",
      "inventory_operations",
      "contacts_list",
      "dashboard_custom_charts",
    ];

    let cloudHydrated = false;

    const hydrateCloudState = async () => {
      const info = getLoggedInUserInfo();
      if (!info.email || info.userKey === "guest") {
        cloudHydrated = true;
        return;
      }
      try {
          const activeId = localStorage.getItem(`beraxis_active_branch_id_${info.userKey}`) || localStorage.getItem("beraxis_active_branch_id") || `CLS-${info.userKey.slice(0, 6).toUpperCase()}-0001`;
          const res = await fetch(`/api/workspace/state?email=${encodeURIComponent(info.email)}&cluster_id=${encodeURIComponent(activeId)}&t=${Date.now()}`, {
            cache: "no-store",
          });
        if (!res.ok) {
          cloudHydrated = true;
          return;
        }
        const data = await res.json();
        const cloud = data?.state;
        if (!cloud || typeof cloud !== "object") {
          cloudHydrated = true;
          return;
        }
        let hydrated = false;
        const cloudDemoSeedAt = String(cloud["beraxis_demo_seeded_at"] || "");
        const localDemoSeedAt = localStorage.getItem("beraxis_demo_seeded_at") || "";
        const isFreshDemoSeed = Boolean(cloudDemoSeedAt && cloudDemoSeedAt !== localDemoSeedAt);
        for (const [k, v] of Object.entries(cloud)) {
          if (typeof v !== "string") continue;
          const existingLocal = localStorage.getItem(k);
          const localIsEmptyPlaceholder = !existingLocal || existingLocal === "[]" || existingLocal === "{}";
          const cloudHasRealData = v !== "" && v !== "[]" && v !== "{}";
          if (
            !existingLocal ||
            (localIsEmptyPlaceholder && cloudHasRealData) ||
            (isFreshDemoSeed && (k.startsWith("beraxis_branches_") || k.startsWith("beraxis_active_branch_id") || k.includes("DEMO-ADMIN-")))
          ) {
            localStorage.setItem(k, v);
            hydrated = true;
          }
        }
        if (isFreshDemoSeed) {
          localStorage.setItem("beraxis_demo_seeded_at", cloudDemoSeedAt);
        }
        cloudHydrated = true;
        if (hydrated) {
          loadUserScopedContext();
        } else if (!localStorage.getItem(`beraxis_branches_${info.userKey}`)) {
          // Auto-provision default primary workspace for logged-in users with no saved branch yet
          const rawUser = localStorage.getItem("user");
          const parsedUser = rawUser ? JSON.parse(rawUser) : {};
          const defaultCompany = parsedUser?.company_name || parsedUser?.name || "My Workspace";
          const defaultIndustry = getIndustryById(parsedUser?.industry_id || GLOBAL_INDUSTRIES[0].id);
          const invitedMods =
            Array.isArray(parsedUser?.allowed_modules) && !parsedUser.allowed_modules.includes("*")
              ? parsedUser.allowed_modules.map((m: string) => (m.startsWith("/") ? m : `/${m}`))
              : null;
          const defaultBranch: BusinessBranch = {
            id: parsedUser?.company_id || `CLS-${info.userKey.slice(0, 6).toUpperCase()}-${parsedUser?.account_type === "company" ? "HQ01" : "SOLO"}`,
            name: defaultCompany,
            code: "HQ-01",
            industryId: defaultIndustry.id,
            subSector: defaultIndustry.subSectors[0] || "General",
            operationMode: "Standard",
            location: "Global",
            currency: "USD",
            enabledModules: invitedMods || [
              "/dashboard", "/crm", "/sales", "/accounting", "/inventory",
              "/employees", "/team", "/approvals", "/reports", "/settings",
            ],
            sharingRules: {
              shareEmployees: true,
              shareCustomers: true,
              shareInventory: true,
              shareAccounting: true,
              shareVendors: true,
            },
            createdAt: new Date().toISOString(),
            isPrimary: true,
            ownerId: info.userKey,
            accountType: parsedUser?.company_name ? "company" : "individual",
            entityType: parsedUser?.company_name ? "company" : "individual",
          };
          localStorage.setItem(`beraxis_branches_${info.userKey}`, JSON.stringify([defaultBranch]));
          localStorage.setItem(`beraxis_active_branch_id_${info.userKey}`, defaultBranch.id);
          localStorage.setItem("beraxis_active_branch_id", defaultBranch.id);
          loadUserScopedContext();
        }
      } catch {}
    };

    let lastSnapshot = "";
    const pushCloudState = async () => {
      if (!cloudHydrated) return;
      const info = getLoggedInUserInfo();
      if (!info.email || info.userKey === "guest") return;
      try {
        const payload: Record<string, string> = {};
        const branchesKey = `beraxis_branches_${info.userKey}`;
        const branchesVal = localStorage.getItem(branchesKey);
        if (branchesVal) payload[branchesKey] = branchesVal;

        const activeBranchKey = `beraxis_active_branch_id_${info.userKey}`;
        const activeBranchVal = localStorage.getItem(activeBranchKey);
        if (activeBranchVal) payload[activeBranchKey] = activeBranchVal;

        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k) continue;
          if (CLOUD_SYNC_PREFIXES.some((p) => k.includes(p))) {
            const val = localStorage.getItem(k);
            if (val && val !== "[]" && val !== "{}") payload[k] = val;
          }
        }
        const snap = JSON.stringify(payload);
        if (!snap || snap === "{}" || snap === lastSnapshot || snap.length > 250000) return;
        lastSnapshot = snap;
        await fetch("/api/workspace/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: info.email,
            cluster_id: activeBranchVal || `CLS-${info.userKey.slice(0, 6).toUpperCase()}-0001`,
            state: payload,
          }),
        });
      } catch {}
    };

    loadUserScopedContext();
    syncLivePlan();
    hydrateCloudState();

    const cloudInterval = setInterval(pushCloudState, 20000);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") pushCloudState();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const handleAuthOrStorageChange = () => {
      loadUserScopedContext();
      syncLivePlan();
      hydrateCloudState();
    };

    window.addEventListener("beraxis_auth_changed", handleAuthOrStorageChange);
    window.addEventListener("storage", handleAuthOrStorageChange);
    return () => {
      clearInterval(cloudInterval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beraxis_auth_changed", handleAuthOrStorageChange);
      window.removeEventListener("storage", handleAuthOrStorageChange);
    };
  }, [loadUserScopedContext]);

  const isFreePlan = userPlan === "free";

  const setUserPlan = (plan: UserPlanType) => {
    const info = getLoggedInUserInfo();
    const uKey = info.userKey;
    setUserPlanState(plan);
    try {
      localStorage.setItem(`beraxis_plan_${uKey}`, plan);
    } catch {}
  };

  const setFreeSelectedApp = (appHrefOrName: string) => {
    const info = getLoggedInUserInfo();
    const uKey = info.userKey;
    const normalized = normalizeModuleHref(appHrefOrName);
    if (
      normalized === "/crm/leads-pool" ||
      normalized === "/crm/lead-bank" ||
      normalized === "/leads-pool" ||
      normalized === "/lead-pool" ||
      normalized === "/settings"
    ) {
      return;
    }
    setFreeSelectedAppState(normalized);
    try {
      localStorage.setItem(`beraxis_free_app_${uKey}`, normalized);
      localStorage.setItem("selectedModule", HREF_TO_MODULE_NAME[normalized] || normalized);
    } catch {}

    // Also update active branch modules if on free plan
    if (isFreePlan && branches.length > 0) {
      const updated = branches.map(b => ({
        ...b,
        enabledModules: normalized ? [normalized, "/settings"] : ["/settings"]
      }));
      saveBranches(updated);
    }
  };

  // Persist user-scoped branches
  const saveBranches = (newBranches: BusinessBranch[]) => {
    const info = getLoggedInUserInfo();
    const uKey = info.userKey;
    setBranches(newBranches);
    try {
      localStorage.setItem(`beraxis_branches_${uKey}`, JSON.stringify(newBranches));
    } catch {}
  };

  const setActiveBranchId = (id: string) => {
    const info = getLoggedInUserInfo();
    const uKey = info.userKey;
    setActiveBranchIdState(id);
    try {
      localStorage.setItem(`beraxis_active_branch_id_${uKey}`, id);
      localStorage.setItem("beraxis_active_branch_id", id);
    } catch {}
  };

  const activeBranch: BusinessBranch | null =
    branches.find(b => b.id === activeBranchId) || (branches.length > 0 ? branches[0] : null);

  const activeIndustry = activeBranch
    ? getIndustryById(activeBranch.industryId)
    : GLOBAL_INDUSTRIES[0];

  const hasSelectedIndustry = Boolean(activeBranch && branches.length > 0);

  const createBranch = (data: Omit<BusinessBranch, "id" | "createdAt">): BusinessBranch => {
    const info = getLoggedInUserInfo();
    const uKey = info.userKey;
    const resolvedEntityType = data.entityType || data.accountType || info.accountType;
    const suffix = resolvedEntityType === "individual" && branches.length === 0
      ? "SOLO"
      : Date.now().toString().slice(-4);
    const newId = `CLS-${uKey.slice(0, 6).toUpperCase()}-${suffix}`;

    // Enforce Free Plan 1-App + Settings rule
    let finalModules = data.enabledModules || [];
    if (isFreePlan) {
      const nonFreeExcluded = finalModules.filter(
        m =>
          m !== "/settings" &&
          m !== "/crm/leads-pool" &&
          m !== "/crm/lead-bank" &&
          m !== "/leads-pool" &&
          m !== "/lead-pool"
      );
      const chosenOne = freeSelectedApp || nonFreeExcluded[0] || "/accounting";
      finalModules = [chosenOne, "/settings"];
      if (chosenOne !== freeSelectedApp) {
        setFreeSelectedAppState(chosenOne);
        try {
          localStorage.setItem(`beraxis_free_app_${uKey}`, chosenOne);
        } catch {}
      }
    } else {
      if (!finalModules.includes("/reports")) {
        finalModules = [...finalModules, "/reports"];
      }
      if (!finalModules.includes("/settings")) {
        finalModules = [...finalModules, "/settings"];
      }
    }

    const newBranch: BusinessBranch = {
      ...data,
      enabledModules: finalModules,
      modules: finalModules,
      id: newId,
      createdAt: new Date().toISOString().slice(0, 10),
      isPrimary: branches.length === 0,
      ownerId: uKey,
      accountType: resolvedEntityType,
      entityType: resolvedEntityType
    };

    // Provision dedicated isolated micro-database cluster in private vault for this new company/solo entity
    if (info.email) {
      fetch("/api/workspace/cluster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clusterId: newId,
          email: info.email,
          companyName: data.name,
          entityType: resolvedEntityType,
        }),
      }).catch(() => {});
    }

    // Free Plan only allows 1 single company workspace
    const updated = isFreePlan ? [newBranch] : [...branches, newBranch];
    saveBranches(updated);
    setActiveBranchId(newId);
    return newBranch;
  };

  const updateBranch = (id: string, updates: Partial<BusinessBranch>) => {
    let finalUpdates = { ...updates };
    if (isFreePlan && finalUpdates.enabledModules) {
      const nonSettings = finalUpdates.enabledModules.filter(
        m =>
          m !== "/settings" &&
          m !== "/crm/leads-pool" &&
          m !== "/crm/lead-bank" &&
          m !== "/leads-pool" &&
          m !== "/lead-pool"
      );
      const chosenOne = nonSettings[nonSettings.length - 1] || freeSelectedApp || "/accounting";
      finalUpdates.enabledModules = [chosenOne, "/settings"];
      setFreeSelectedApp(chosenOne);
    }
    const updated = branches.map(b => (b.id === id ? { ...b, ...finalUpdates } : b));
    saveBranches(updated);
  };

  const deleteBranch = (id: string) => {
    const info = getLoggedInUserInfo();
    const uKey = info.userKey;
    const updated = branches.filter(b => b.id !== id);
    saveBranches(updated);
    if (activeBranchId === id && updated.length > 0) {
      setActiveBranchId(updated[0].id);
    } else if (updated.length === 0) {
      setActiveBranchIdState(null);
      localStorage.removeItem(`beraxis_active_branch_id_${uKey}`);
      localStorage.removeItem("beraxis_active_branch_id");
    }
  };

  const resetToIndustrySelection = () => {
    const info = getLoggedInUserInfo();
    const uKey = info.userKey;
    setBranches([]);
    setActiveBranchIdState(null);
    try {
      localStorage.removeItem(`beraxis_branches_${uKey}`);
      localStorage.removeItem(`beraxis_active_branch_id_${uKey}`);
      localStorage.removeItem("beraxis_active_branch_id");
    } catch {}
  };

  const toggleModuleForActiveBranch = (moduleHref: string) => {
    if (!activeBranch) return;
    // Never allow Lead Pool on Free Plan
    if (
      isFreePlan &&
      (moduleHref === "/crm/leads-pool" ||
        moduleHref === "/crm/lead-bank" ||
        moduleHref === "/leads-pool" ||
        moduleHref === "/lead-pool")
    ) {
      return;
    }
    if (isFreePlan) {
      if (moduleHref === "/settings") return;
      setFreeSelectedApp(moduleHref);
      updateBranch(activeBranch.id, { enabledModules: [moduleHref, "/settings"] });
      return;
    }
    const currentModules = activeBranch.enabledModules || [];
    const isPresent = currentModules.includes(moduleHref);
    const updatedModules = isPresent
      ? currentModules.filter(m => m !== moduleHref)
      : [...currentModules, moduleHref];

    updateBranch(activeBranch.id, { enabledModules: updatedModules });
  };

  const isLeadPoolUnlocked = (): boolean => {
    return !isFreePlan;
  };

  const isModuleActive = (moduleHref: string): boolean => {
    // Settings is always available; Reports is available on all paid workspaces
    if (moduleHref === "/settings") return true;
    if (moduleHref === "/reports" && !isFreePlan) return true;

    // Lead Pool is strictly ONLY available on Paid Plans (Standard, Custom, or Leads Pool Solo)
    if (
      moduleHref === "/crm/leads-pool" ||
      moduleHref === "/crm/lead-bank" ||
      moduleHref === "/leads-pool" ||
      moduleHref === "/lead-pool"
    ) {
      return userPlan === "leadspool" || !isFreePlan;
    }

    if (userPlan === "leadspool") {
      const allowed = ["/crm/leads-pool", "/crm/lead-bank", "/crm", "/contacts", "/settings"];
      return allowed.some(a => moduleHref === a || moduleHref.startsWith(`${a}/`));
    }

    // On Free Plan, ONLY the 1 chosen major app (plus Settings) is active!
    if (isFreePlan) {
      const targetApp =
        freeSelectedApp ||
        activeBranch?.enabledModules?.find(
          m =>
            m !== "/settings" &&
            m !== "/crm/leads-pool" &&
            m !== "/crm/lead-bank"
        ) ||
        "";
      if (!targetApp) return false;
      return moduleHref === targetApp || moduleHref.startsWith(`${targetApp}/`);
    }

    if (!activeBranch || !activeBranch.enabledModules) return true;

    // Built-in Office Automation & Workspace Productivity apps are always available on non-free plans
    const CORE_OFFICE_MODULES = [
      "/dashboard",
      "/reports",
      "/forms",
      "/team",
      "/approvals",
      "/spreadsheets",
      "/slides",
      "/documents",
      "/knowledge",
      "/calendar",
      "/todo",
      "/meet",
      "/discuss",
      "/sign",
      "/migration"
    ];
    if (CORE_OFFICE_MODULES.some(m => moduleHref === m || moduleHref.startsWith(`${m}/`))) {
      return true;
    }

    // Ensure already-created Call Center workspaces automatically unlock newly shipped Call Center & HRMS modules
    if (
      activeBranch.industryId === "call_center" ||
      activeBranch.enabledModules.includes("/call-center")
    ) {
      const CALL_CENTER_AUTO_MODULES = [
        "/call-center",
        "/buyer-portal",
        "/employees",
        "/attendances",
        "/payroll",
        "/accounting",
      ];
      if (CALL_CENTER_AUTO_MODULES.some(m => moduleHref === m || moduleHref.startsWith(`${m}/`))) {
        return true;
      }
    }

    return activeBranch.enabledModules.some(m => moduleHref === m || moduleHref.startsWith(`${m}/`));
  };

  const getEntityStorageKey = (resourceType: string): string => {
    const uKey = currentUserKey || getLoggedInUserInfo().userKey || "guest";
    const branchId = activeBranch?.id || `CLS-${uKey.slice(0, 6).toUpperCase()}-SOLO`;
    return `beraxis_${uKey}_${branchId}_${resourceType}`;
  };

  const currencySymbol = getCurrencySymbol(activeBranch?.currency);
  const formatMoney = (amount: number): string => {
    const safe = Number.isFinite(amount) ? amount : 0;
    return `${currencySymbol}${safe.toLocaleString()}`;
  };

  return (
    <BranchContext.Provider
      value={{
        branches,
        activeBranch,
        activeIndustry,
        hasSelectedIndustry,
        userPlan,
        planTier: userPlan,
        isFreePlan,
        freeSelectedApp,
        freePlanModule: freeSelectedApp,
        accountType,
        currentUserKey,
        userEmail,
        currencySymbol,
        formatMoney,
        setUserPlan,
        setFreeSelectedApp,
        setActiveBranchId,
        createBranch,
        updateBranch,
        deleteBranch,
        resetToIndustrySelection,
        toggleModuleForActiveBranch,
        isModuleActive,
        isModuleEnabled: isModuleActive,
        isLeadPoolUnlocked,
        hasLeadsPoolAccess: userPlan === "leadspool" || userPlan === "standard" || userPlan === "premium",
        getEntityStorageKey,
        refreshUserContext: loadUserScopedContext
      }}
    >
      {children}
    </BranchContext.Provider>
  );
}

export function useBranchContext() {
  const context = useContext(BranchContext);
  if (!context) {
    throw new Error("useBranchContext must be used within a BranchProvider");
  }
  return context;
}
