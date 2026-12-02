"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  GLOBAL_INDUSTRIES,
  GlobalIndustryId,
  getIndustryById,
  IndustryArchetype,
  analyzeBusinessExplanation
} from "@/lib/industryTaxonomy";
import { useBranchContext, BusinessBranch, BranchSharingRules } from "@/lib/branchContext";
import {
  Sparkles,
  Building2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Sliders,
  Check,
  Package,
  Layers,
  ShoppingBag,
  Briefcase,
  Cog,
  Stethoscope,
  Truck,
  HardHat,
  GraduationCap,
  Wrench,
  UtensilsCrossed,
  HelpCircle,
  Plus,
  Dumbbell,
  HeartHandshake,
  Globe,
  Search,
  UploadCloud,
  Filter
} from "lucide-react";

// Icon mapping
const ICON_MAP: Record<string, any> = {
  UtensilsCrossed,
  ShoppingBag,
  Briefcase,
  Cog,
  Stethoscope,
  Truck,
  Building: Building2,
  Wrench,
  HardHat,
  GraduationCap,
  Dumbbell,
  HeartHandshake,
  Globe
};

// All available 35+ Enterprise Modules
const ALL_SYSTEM_MODULES = [
  { name: "Hierarchical Tasks & Deadlines", href: "/tasks", category: "Operations", icon: CheckCircle2, color: "bg-indigo-600" },
  { name: "Workflow Approvals Center", href: "/approvals", category: "Operations", icon: CheckCircle2, color: "bg-amber-600" },
  { name: "Enterprise Reports & BI Suite", href: "/reports", category: "Analytics & BI", icon: Layers, color: "bg-purple-700" },
  { name: "AI Business Copilot", href: "/ai", category: "Analytics & BI", icon: Sparkles, color: "bg-fuchsia-600" },
  { name: "Call Center, Dialer & Campaigns", href: "/call-center", category: "Sales & CRM", icon: Briefcase, color: "bg-sky-600" },
  { name: "External Buyer Portal & IO/SLAs", href: "/buyer-portal", category: "Sales & CRM", icon: CheckCircle2, color: "bg-teal-600" },
  { name: "Public Lead & Intake Forms", href: "/forms", category: "Sales & CRM", icon: Layers, color: "bg-violet-600" },
  { name: "Team, Seats & Org Hierarchy", href: "/team", category: "Human Resources", icon: Briefcase, color: "bg-purple-600" },
  { name: "Website Builder", href: "/website", category: "Commerce", icon: Globe, color: "bg-blue-600" },
  { name: "eCommerce Storefront", href: "/shop", category: "Commerce", icon: ShoppingBag, color: "bg-emerald-600" },
  { name: "1-Click Data Migration Hub", href: "/migration", category: "Operations", icon: UploadCloud, color: "bg-cyan-600" },
  { name: "Global Leads Pool (Verified Directory)", href: "/crm/leads-pool", category: "Sales & CRM", icon: Globe, color: "bg-cyan-500" },
  { name: "NGOs, Grants & Humanitarian Hub", href: "/ngos", category: "NGOs & Non-Profit", icon: HeartHandshake, color: "bg-rose-600" },
  { name: "Point of Sale (POS)", href: "/pos", category: "Commerce", icon: ShoppingBag, color: "bg-amber-600" },
  { name: "Kitchen Display (KDS)", href: "/pos/kds", category: "Food & Beverage", icon: UtensilsCrossed, color: "bg-red-600" },
  { name: "Recipe & BOM Costing", href: "/pos/recipes", category: "Food & Beverage", icon: Layers, color: "bg-orange-600" },
  { name: "Floor Plan & Tables", href: "/pos/tables", category: "Food & Beverage", icon: Building2, color: "bg-amber-700" },
  { name: "Club & Fitness Hub", href: "/club", category: "Sports & Fitness", icon: Dumbbell, color: "bg-emerald-600" },
  { name: "Inventory Management", href: "/inventory", category: "Supply Chain", icon: Package, color: "bg-purple-600" },
  { name: "Barcode Generator", href: "/barcode", category: "Commerce", icon: Package, color: "bg-pink-600" },
  { name: "Purchase & Vendors", href: "/purchase", category: "Supply Chain", icon: ShoppingBag, color: "bg-pink-600" },
  { name: "Sales & Invoicing", href: "/sales", category: "Commerce", icon: Layers, color: "bg-orange-600" },
  { name: "Accounting & Finance", href: "/accounting", category: "Finance", icon: Layers, color: "bg-red-500" },
  { name: "CRM & Pipelines", href: "/crm", category: "Sales & CRM", icon: Briefcase, color: "bg-cyan-600" },
  { name: "Contacts & Clients", href: "/contacts", category: "Sales & CRM", icon: Briefcase, color: "bg-purple-500" },
  { name: "Project Management", href: "/project", category: "Operations", icon: Layers, color: "bg-blue-600" },
  { name: "Timesheets", href: "/timesheets", category: "Operations", icon: Sliders, color: "bg-indigo-500" },
  { name: "Planning & Shift Scheduling", href: "/planning", category: "Operations", icon: Sliders, color: "bg-yellow-500" },
  { name: "Manufacturing Orders", href: "/manufacturing", category: "Production", icon: Cog, color: "bg-orange-700" },
  { name: "Employees & Staff", href: "/employees", category: "Human Resources", icon: Briefcase, color: "bg-indigo-600" },
  { name: "Payroll & Payslips", href: "/payroll", category: "Human Resources", icon: Layers, color: "bg-pink-400" },
  { name: "Biometric Attendance", href: "/attendances", category: "Human Resources", icon: CheckCircle2, color: "bg-orange-400" },
  { name: "Recruitment & Jobs", href: "/recruitment", category: "Human Resources", icon: Briefcase, color: "bg-teal-600" },
  { name: "Contracts & Legal Sign", href: "/employees/contracts", category: "Human Resources", icon: Layers, color: "bg-blue-500" },
  { name: "Sign Digital Studio", href: "/sign", category: "Legal & Docs", icon: Layers, color: "bg-cyan-400" },
  { name: "Appointments & Clinic", href: "/appointments", category: "Services", icon: Stethoscope, color: "bg-cyan-500" },
  { name: "Vehicle Job Cards", href: "/automotive", category: "Automotive", icon: Wrench, color: "bg-red-600" },
  { name: "Property & Tenant Leases", href: "/real-estate", category: "Real Estate", icon: Building2, color: "bg-indigo-600" },
  { name: "Education & Academy", href: "/education", category: "Education", icon: GraduationCap, color: "bg-teal-600" },
  { name: "Documents & Vault (Word)", href: "/documents", category: "Office Automation", icon: Layers, color: "bg-blue-400" },
  { name: "Sheets (Excel Alternative)", href: "/spreadsheets", category: "Office Automation", icon: Layers, color: "bg-emerald-600" },
  { name: "Slides & Decks (PowerPoint)", href: "/slides", category: "Office Automation", icon: Layers, color: "bg-indigo-600" },
  { name: "Team Calendar", href: "/calendar", category: "Office Automation", icon: Layers, color: "bg-yellow-600" },
  { name: "To-Do & Tasks", href: "/todo", category: "Office Automation", icon: CheckCircle2, color: "bg-blue-500" },
  { name: "Team Discuss Chat", href: "/discuss", category: "Communication", icon: Layers, color: "bg-orange-500" },
  { name: "Helpdesk & Tickets", href: "/helpdesk", category: "Services", icon: HelpCircle, color: "bg-indigo-500" },
  { name: "Video Meet Rooms", href: "/meet", category: "Communication", icon: Layers, color: "bg-purple-600" },
  { name: "Surveys & Feedback", href: "/surveys", category: "Marketing", icon: Layers, color: "bg-blue-400" },
  { name: "Knowledge Base", href: "/knowledge", category: "Operations", icon: Layers, color: "bg-teal-500" }
];

interface BranchSetupWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBranch?: BusinessBranch | null;
}

export default function BranchSetupWizardModal({
  isOpen,
  onClose,
  editingBranch = null
}: BranchSetupWizardModalProps) {
  const { createBranch, updateBranch, isFreePlan, freeSelectedApp, setFreeSelectedApp, accountType } = useBranchContext();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // AI Prompt text
  const [aiPrompt, setAiPrompt] = useState("");
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);

  // Search & Filter in Module selection
  const [moduleSearch, setModuleSearch] = useState("");
  const [moduleCategoryFilter, setModuleCategoryFilter] = useState("ALL");

  // Wizard state
  const [selectedIndustryId, setSelectedIndustryId] = useState<GlobalIndustryId>(
    editingBranch?.industryId || "food_beverage"
  );
  const [entityType, setEntityType] = useState<"individual" | "company">(
    editingBranch?.entityType || accountType || "company"
  );
  const [branchName, setBranchName] = useState(editingBranch?.name || "");
  const [branchCode, setBranchCode] = useState(editingBranch?.code || "");
  const [subSector, setSubSector] = useState(editingBranch?.subSector || "");
  const [operationMode, setOperationMode] = useState(editingBranch?.operationMode || "");
  const [location, setLocation] = useState(editingBranch?.location || "Main Facility");
  const [currency, setCurrency] = useState(editingBranch?.currency || "$ USD");

  // Sharing Rules
  const [sharingRules, setSharingRules] = useState<BranchSharingRules>(
    editingBranch?.sharingRules || {
      shareEmployees: false,
      shareCustomers: false,
      shareInventory: false,
      shareAccounting: false,
      shareVendors: false
    }
  );

  // Selected Modules Checklist
  const [selectedModules, setSelectedModules] = useState<string[]>(
    editingBranch?.enabledModules || getIndustryById("food_beverage").defaultModules
  );

  // Synchronize state when opening modal or changing editingBranch
  useEffect(() => {
    if (isOpen) {
      if (editingBranch) {
        setSelectedIndustryId(editingBranch.industryId || "food_beverage");
        setEntityType(editingBranch.entityType || accountType || "company");
        setBranchName(editingBranch.name || "");
        setBranchCode(editingBranch.code || "");
        setSubSector(editingBranch.subSector || "");
        setOperationMode(editingBranch.operationMode || "");
        setLocation(editingBranch.location || "Main Facility");
        setCurrency(editingBranch.currency || "$ USD");
        setSharingRules(editingBranch.sharingRules || {
          shareEmployees: false,
          shareCustomers: false,
          shareInventory: false,
          shareAccounting: false,
          shareVendors: false
        });
        if (isFreePlan) {
          setSelectedModules([freeSelectedApp || "/crm"]);
        } else {
          setSelectedModules(editingBranch.enabledModules || getIndustryById(editingBranch.industryId).defaultModules);
        }
        setStep(4); // Open straight to Module Manager for instant app adding/removing!
      } else {
        setSelectedIndustryId("food_beverage");
        setEntityType(accountType || "company");
        setBranchName("");
        setBranchCode("");
        setSubSector(getIndustryById("food_beverage").subSectors[0]);
        setOperationMode(getIndustryById("food_beverage").operationModes[0]?.id || "");
        setLocation("Main Facility");
        setCurrency("$ USD");
        if (isFreePlan) {
          setSelectedModules([freeSelectedApp || "/crm"]);
        } else {
          setSelectedModules(getIndustryById("food_beverage").defaultModules);
        }
        setStep(1);
      }
      setModuleSearch("");
      setModuleCategoryFilter("ALL");
    }
  }, [isOpen, editingBranch, isFreePlan, freeSelectedApp, accountType]);

  const [mounted, setMounted] = useState(false);
  const [aiAnalysisSummary, setAiAnalysisSummary] = useState("");
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const currentIndustry = getIndustryById(selectedIndustryId);

  // AI Natural Language Business Explainer & Auto-Setup
  const handleAiAutoConfigure = (instantLaunch = false) => {
    if (!aiPrompt.trim()) return;
    setIsAiAnalyzing(true);

    setTimeout(() => {
      const result = analyzeBusinessExplanation(aiPrompt);
      const ind = getIndustryById(result.industryId);

      setSelectedIndustryId(result.industryId);
      setSubSector(result.subSector);
      setOperationMode(result.operationMode);
      const resolvedMods = isFreePlan
        ? [result.recommendedModules.find(m => m !== "/crm/leads-pool" && m !== "/settings" && m !== "/dashboard") || "/crm"]
        : result.recommendedModules;
      setSelectedModules(resolvedMods);
      setAiAnalysisSummary(result.summary);
      const resolvedName = branchName.trim() || result.suggestedCompanyName;
      if (!branchName.trim()) {
        setBranchName(resolvedName);
      }
      setIsAiAnalyzing(false);

      if (instantLaunch) {
        const finalModules = isFreePlan
          ? Array.from(new Set([resolvedMods[0] || "/crm", "/settings"]))
          : Array.from(new Set([...resolvedMods, "/settings"]));
        const payload = {
          name: resolvedName,
          code: branchCode.trim() || `${result.industryId.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
          industryId: result.industryId,
          subSector: result.subSector || ind.subSectors[0],
          operationMode: result.operationMode || ind.operationModes[0]?.id || "default",
          location: location.trim() || "Main Facility",
          currency: currency.trim() || "$ USD",
          enabledModules: finalModules,
          sharingRules,
          entityType,
          isPrimary: false
        };
        if (editingBranch) {
          updateBranch(editingBranch.id, payload);
        } else {
          createBranch(payload);
        }
        onClose();
      } else {
        setStep(4);
      }
    }, 350);
  };

  const handleSelectIndustry = (indId: GlobalIndustryId) => {
    setSelectedIndustryId(indId);
    const ind = getIndustryById(indId);
    setSubSector(ind.subSectors[0]);
    setOperationMode(ind.operationModes[0]?.id || "");
    setSelectedModules(isFreePlan ? [ind.defaultModules.find(m => m !== "/crm/leads-pool" && m !== "/settings") || "/crm"] : ind.defaultModules);
    if (!branchName) {
      setBranchName(`${ind.name.split(" ")[0]} Hub`);
    }
  };

  const toggleModule = (href: string) => {
    if (isFreePlan) {
      if (href === "/crm/leads-pool" || href === "/crm/lead-bank" || href === "/leads-pool") {
        alert("🔒 Leads Pool is strictly available on Paid Plans (Standard or Premium) only. Please upgrade your subscription to unlock Leads Pool.");
        return;
      }
      setSelectedModules([href]);
      setFreeSelectedApp(href);
      return;
    }
    if (selectedModules.includes(href)) {
      setSelectedModules(selectedModules.filter(m => m !== href));
    } else {
      setSelectedModules([...selectedModules, href]);
    }
  };

  const handleFinalize = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim()) return;

    const finalModules = isFreePlan
      ? Array.from(new Set([selectedModules[0] || freeSelectedApp || "/crm", "/settings"]))
      : Array.from(new Set([...selectedModules, "/settings"]));

    if (isFreePlan && selectedModules[0]) {
      setFreeSelectedApp(selectedModules[0]);
    }

    const payload = {
      name: branchName.trim(),
      code: branchCode.trim() || `${selectedIndustryId.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
      industryId: selectedIndustryId,
      subSector: subSector || currentIndustry.subSectors[0],
      operationMode: operationMode || currentIndustry.operationModes[0]?.id || "default",
      location: location.trim() || "Main Facility",
      currency: currency.trim() || "$ USD",
      enabledModules: finalModules,
      sharingRules,
      entityType,
      isPrimary: false
    };

    if (editingBranch) {
      updateBranch(editingBranch.id, payload);
    } else {
      createBranch(payload);
    }

    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto selection:bg-purple-500 selection:text-white">
      <div className="bg-[#0b0e17] border border-gray-700/80 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl relative text-white my-auto">
        {/* Wizard Header */}
        <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-[#101524] rounded-t-3xl shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl shadow-lg shadow-purple-600/30 text-white">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {editingBranch ? "Configure Branch & Industry" : "Multi-Entity Industry Onboarding"}
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Step {step} of 4
                </span>
              </h3>
              <p className="text-xs text-gray-400">
                {step === 1 && "Select or describe your worldwide industry archetype"}
                {step === 2 && "Configure business branch details & operational mode"}
                {step === 3 && "Set cross-entity resource sharing rules"}
                {step === 4 && "Pre-finalization review & customize active modules"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Wizard Step Progress Bar */}
        <div className="grid grid-cols-4 border-b border-gray-800 text-[11px] font-bold text-center bg-gray-900/40 shrink-0">
          {[
            { num: 1, label: "1. Industry Sector" },
            { num: 2, label: "2. Operations & Mode" },
            { num: 3, label: "3. Sharing Rules" },
            { num: 4, label: "4. Review & Modules" }
          ].map(s => (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num as any)}
              className={`py-2.5 transition-all border-b-2 ${
                step === s.num
                  ? "border-purple-500 text-purple-300 bg-purple-600/10 font-extrabold"
                  : step > s.num
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-gray-500"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Wizard Step Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs custom-scrollbar">
          {/* STEP 1: INDUSTRY SELECTOR & AI PROMPT */}
          {step === 1 && (
            <div className="space-y-5">
              {/* AI Natural Language Profiler Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-purple-950/40 border border-purple-500/30 space-y-3 shadow-lg">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-purple-300 font-bold">
                    <Sparkles size={16} className="text-purple-400" />
                    <span>Explain Your Business — BERAXIS Auto-Builds Your Apps</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Supports Single or Multi-Niche Businesses
                  </span>
                </div>
                <p className="text-gray-300 text-xs">
                  Explain what your company does in plain English (e.g. <em>&quot;We run a restaurant and supermarket with barcode scanning, kitchen KDS, delivery, outbound call center, and HR payroll&quot;</em>) and BERAXIS will automatically configure all required apps:
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={e => setAiPrompt(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleAiAutoConfigure(false)}
                    placeholder="Describe your business, operations, departments, or required workflows..."
                    className="flex-1 bg-gray-950/80 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    disabled={isAiAnalyzing || !aiPrompt.trim()}
                    onClick={() => handleAiAutoConfigure(false)}
                    className="px-4 py-2 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-400/40 disabled:opacity-50 text-purple-100 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {isAiAnalyzing ? "Analyzing..." : "Auto-Select Apps"}
                  </button>
                  <button
                    type="button"
                    disabled={isAiAnalyzing || !aiPrompt.trim()}
                    onClick={() => handleAiAutoConfigure(true)}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white rounded-xl font-bold shadow-md shadow-emerald-600/30 transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Sparkles size={13} />
                    <span>1-Click Auto-Setup &amp; Launch</span>
                  </button>
                </div>
                {aiAnalysisSummary && (
                  <div className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2 flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                    <span>{aiAnalysisSummary}</span>
                  </div>
                )}
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-3">
                  Or Select Worldwide Industry Archetype (10 Global Categories):
                </span>

                {/* Industry Grid Styled exactly like the Apps Tiles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {GLOBAL_INDUSTRIES.map(industry => {
                    const isSelected = selectedIndustryId === industry.id;
                    const IconComponent = ICON_MAP[industry.iconName] || Building2;
                    return (
                      <div
                        key={industry.id}
                        onClick={() => handleSelectIndustry(industry.id)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 ${
                          isSelected
                            ? "bg-[#161c2c] border-purple-500 shadow-xl shadow-purple-950/60 ring-1 ring-purple-500"
                            : "bg-[#101420] border-gray-800 hover:border-gray-700 hover:bg-gray-900/60"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-11 h-11 rounded-2xl ${industry.themeColor} flex items-center justify-center text-white shadow-lg shrink-0`}>
                            <IconComponent size={22} />
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-bold text-sm text-white flex items-center gap-1.5">
                              <span>{industry.name}</span>
                              {isSelected && <CheckCircle2 size={14} className="text-emerald-400" />}
                            </div>
                            <p className="text-[11px] text-gray-400 line-clamp-1">{industry.tagline}</p>
                          </div>
                        </div>

                        <p className="text-[11px] text-gray-300 leading-relaxed line-clamp-2">
                          {industry.description}
                        </p>

                        <div className="flex flex-wrap gap-1 pt-1 border-t border-gray-800/80">
                          {industry.operationModes.map(m => (
                            <span key={m.id} className="text-[9px] px-2 py-0.5 rounded-full bg-gray-900 text-gray-300 border border-gray-800">
                              {m.badge}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: BRANCH DETAILS & OPERATIONAL SETTINGS */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-[#101524] border border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${currentIndustry.themeColor} flex items-center justify-center text-white font-bold`}>
                    {currentIndustry.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-purple-400">Selected Archetype</span>
                    <h4 className="font-bold text-white text-sm">{currentIndustry.name}</h4>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-purple-400 hover:text-purple-300 font-bold hover:underline"
                >
                  Change Category
                </button>
              </div>

              {/* Entity Structure Selector: Individual vs Company */}
              <div>
                <label className="font-bold text-gray-300 block mb-2">Entity Structure Type *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setEntityType("individual")}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      entityType === "individual"
                        ? "bg-purple-950/40 border-purple-500 text-white ring-1 ring-purple-500/40"
                        : "bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700"
                    }`}
                  >
                    <div className="font-bold text-xs text-white flex items-center justify-between">
                      <span>👤 Individual Entity (Single User)</span>
                      {entityType === "individual" && <CheckCircle2 size={14} className="text-emerald-400" />}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Form an independent company workspace managed individually by a single user with isolated records.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEntityType("company")}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      entityType === "company"
                        ? "bg-purple-950/40 border-purple-500 text-white ring-1 ring-purple-500/40"
                        : "bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700"
                    }`}
                  >
                    <div className="font-bold text-xs text-white flex items-center justify-between">
                      <span>🏢 Company Organization (Multi-User Ready)</span>
                      {entityType === "company" && <CheckCircle2 size={14} className="text-emerald-400" />}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Independent corporate entity under Beraxis with its own isolated database and multi-user support on paid plans.
                    </p>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Company / Entity Name *</label>
                  <input
                    type="text"
                    required
                    value={branchName}
                    onChange={e => setBranchName(e.target.value)}
                    placeholder="e.g. Downtown Artisan Bakery & Cafe"
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Entity Code / Identifier</label>
                  <input
                    type="text"
                    value={branchCode}
                    onChange={e => setBranchCode(e.target.value)}
                    placeholder="e.g. DT-BAKE-01"
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Specific Sub-Sector / Nature</label>
                  <select
                    value={subSector}
                    onChange={e => setSubSector(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    {currentIndustry.subSectors.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-300 block mb-1">Operating Mode Setting *</label>
                  <select
                    value={operationMode}
                    onChange={e => setOperationMode(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    {currentIndustry.operationModes.map(mode => (
                      <option key={mode.id} value={mode.id}>{mode.badge} - {mode.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Facility Address / City</label>
                  <input
                    type="text"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="e.g. 100 Market St, San Francisco, CA"
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Primary Operating Currency</label>
                  <input
                    type="text"
                    value={currency}
                    onChange={e => setCurrency(e.target.value)}
                    placeholder="e.g. $ USD, € EUR, £ GBP, د.إ AED"
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: SELECTABLE CROSS-ENTITY SHARING RULES */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/20 space-y-1">
                <h4 className="font-bold text-purple-300 text-xs flex items-center gap-1.5">
                  <Sliders size={14} /> Multi-Entity Resource Isolation & Sharing Matrix
                </h4>
                <p className="text-gray-300 text-[11px]">
                  Every entity under Beraxis starts 100% isolated with its own clean data. If you operate multiple branches under your account on a Paid Plan, you can optionally share specific directories across your own branches.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="p-3.5 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-between cursor-pointer hover:bg-gray-850">
                  <div>
                    <span className="font-bold text-white block">Share Employee & HR Directory</span>
                    <span className="text-[10px] text-gray-400">Staff roster & payroll contracts accessible across your branches</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={sharingRules.shareEmployees}
                    onChange={e => setSharingRules({ ...sharingRules, shareEmployees: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>

                <label className="p-3.5 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-between cursor-pointer hover:bg-gray-850">
                  <div>
                    <span className="font-bold text-white block">Share CRM & Customer Contacts</span>
                    <span className="text-[10px] text-gray-400">Universal customer accounts across your branches</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={sharingRules.shareCustomers}
                    onChange={e => setSharingRules({ ...sharingRules, shareCustomers: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>

                <label className="p-3.5 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-between cursor-pointer hover:bg-gray-850">
                  <div>
                    <span className="font-bold text-white block">Share Product Catalog (Global Master)</span>
                    <span className="text-[10px] text-gray-400">Shared product SKUs with branch-isolated stock counts</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={sharingRules.shareInventory}
                    onChange={e => setSharingRules({ ...sharingRules, shareInventory: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>

                <label className="p-3.5 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-between cursor-pointer hover:bg-gray-850">
                  <div>
                    <span className="font-bold text-white block">Consolidated Accounting General Ledger</span>
                    <span className="text-[10px] text-gray-400">Combined balance sheets with branch-level P&L tracking</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={sharingRules.shareAccounting}
                    onChange={e => setSharingRules({ ...sharingRules, shareAccounting: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>

                <label className="p-3.5 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-between cursor-pointer hover:bg-gray-850 sm:col-span-2">
                  <div>
                    <span className="font-bold text-white block">Share Vendors & Purchase Master</span>
                    <span className="text-[10px] text-gray-400">Shared suppliers and central procurement agreements</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={sharingRules.shareVendors}
                    onChange={e => setSharingRules({ ...sharingRules, shareVendors: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {/* STEP 4: PRE-FINALIZATION REVIEW & MODULE TOGGLES */}
          {step === 4 && (
            <div className="space-y-4">
              {/* AI Explain Your Business Bar right inside Step 4 (Manage Apps) */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/50 via-[#111827] to-indigo-950/50 border border-purple-500/40 space-y-2.5 shadow-lg">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-purple-300 font-bold text-xs">
                    <Sparkles size={14} className="text-purple-400" />
                    <span>Explain Your Business — Let BERAXIS Auto-Select Your Apps</span>
                  </div>
                  <span className="text-[10px] text-gray-400">Type what your company does and click Auto-Setup</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={e => setAiPrompt(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleAiAutoConfigure(false)}
                    placeholder="e.g. We run a restaurant with KDS + a retail supermarket with barcode scanner + outbound call center..."
                    className="flex-1 bg-gray-950/90 border border-gray-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    disabled={isAiAnalyzing || !aiPrompt.trim()}
                    onClick={() => handleAiAutoConfigure(false)}
                    className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer"
                  >
                    {isAiAnalyzing ? "Configuring..." : "Auto-Select Apps"}
                  </button>
                  <button
                    type="button"
                    disabled={isAiAnalyzing || !aiPrompt.trim()}
                    onClick={() => handleAiAutoConfigure(true)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer"
                  >
                    Auto-Setup &amp; Save
                  </button>
                </div>
                {aiAnalysisSummary && (
                  <div className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-1.5 flex items-center gap-2">
                    <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                    <span>{aiAnalysisSummary}</span>
                  </div>
                )}
              </div>

              {/* 1-Click Migration Banner for Switching Companies */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-cyan-950/50 via-slate-900 to-purple-950/40 border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                    <UploadCloud size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs sm:text-sm">Switching from Another Software?</span>
                      <span className="bg-cyan-500/20 text-cyan-300 text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-cyan-500/30 font-bold">1-Click Migration</span>
                    </div>
                    <p className="text-[11px] text-gray-300 mt-0.5">
                      Import your past customers, products, and invoices from QuickBooks, Odoo, Toast, Square, or Excel with zero data loss.
                    </p>
                  </div>
                </div>
                <a
                  href="/migration"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-900/30 shrink-0 flex items-center gap-1.5"
                >
                  <UploadCloud size={14} />
                  Launch Migration Hub
                </a>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-purple-950/40 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
                    {editingBranch ? "Company & Apps Configuration" : "Ready to Activate"}
                  </span>
                  <h4 className="font-bold text-white text-base mt-0.5">
                    {branchName || "New Entity"} • {currentIndustry.name} ({entityType === "individual" ? "Individual Entity" : "Company Organization"})
                  </h4>
                  <p className="text-[11px] text-gray-300 mt-0.5">
                    {isFreePlan ? (
                      <span className="text-amber-300 font-semibold">
                        One App Free Plan: Select <strong>1 Major App</strong> below (+ Settings included automatically). Leads Pool requires a Paid Plan.
                      </span>
                    ) : (
                      <>Industry Mode: <strong className="text-white">{operationMode}</strong> • {selectedModules.length} Apps Enabled</>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-purple-600 text-white font-bold px-3.5 py-1.5 rounded-full shadow-md shadow-purple-900/40">
                    {isFreePlan ? "1 Free App + Settings" : `${selectedModules.length} Active Modules`}
                  </span>
                </div>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-300 block">
                      {isFreePlan ? "Select Your 1 Free Major App (Settings Included Automatically):" : "Install / Manage Modules (Click to Add or Remove Any App):"}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {isFreePlan ? "Upgrade to Standard ($18) or Premium ($25) to unlock all 30+ apps and the Global Leads Pool." : "Enable specialized modules like Point of Sale, Leads Pool, Club Hub, Vehicles, etc."}
                    </span>
                  </div>
                  {!isFreePlan && (
                    <div className="flex items-center gap-2 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setSelectedModules(currentIndustry.defaultModules)}
                        className="text-purple-400 hover:text-purple-300 hover:underline font-bold"
                      >
                        Reset Defaults
                      </button>
                      <span className="text-gray-600">•</span>
                      <button
                        type="button"
                        onClick={() => setSelectedModules(ALL_SYSTEM_MODULES.map(m => m.href))}
                        className="text-blue-400 hover:text-blue-300 hover:underline font-bold"
                      >
                        Enable All (30+ Apps)
                      </button>
                    </div>
                  )}
                </div>

                {/* Module Search & Category Bar */}
                <div className="space-y-2 mb-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={moduleSearch}
                      onChange={e => setModuleSearch(e.target.value)}
                      placeholder="Search apps by name (e.g. Leads Pool, POS, Club, KDS, Invoicing, Inventory...)"
                      className="w-full bg-gray-950/80 border border-gray-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-[10px]">
                    {[
                      "ALL",
                      "Commerce",
                      "Food & Beverage",
                      "Sales & CRM",
                      "Supply Chain",
                      "Finance",
                      "Operations",
                      "Human Resources",
                      "Sports & Fitness",
                      "Services",
                      "Real Estate",
                      "Automotive",
                      "Education"
                    ].map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setModuleCategoryFilter(cat)}
                        className={`px-2.5 py-1 rounded-lg font-medium transition-all shrink-0 cursor-pointer ${
                          moduleCategoryFilter === cat
                            ? "bg-purple-600 text-white font-bold shadow-sm"
                            : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto p-1.5 border border-gray-800/80 rounded-2xl bg-gray-950/50">
                  {ALL_SYSTEM_MODULES.filter(mod => {
                    const matchesSearch = mod.name.toLowerCase().includes(moduleSearch.toLowerCase()) || mod.category.toLowerCase().includes(moduleSearch.toLowerCase()) || mod.href.toLowerCase().includes(moduleSearch.toLowerCase());
                    const matchesCat = moduleCategoryFilter === "ALL" || mod.category === moduleCategoryFilter;
                    return matchesSearch && matchesCat;
                  }).map(module => {
                    const isLeadsPoolLocked = isFreePlan && module.href === "/crm/leads-pool";
                    const isEnabled = !isLeadsPoolLocked && selectedModules.includes(module.href);
                    const isRecommended = currentIndustry.defaultModules.includes(module.href);
                    const ModIcon = module.icon;

                    return (
                      <div
                        key={module.href}
                        onClick={() => toggleModule(module.href)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          isLeadsPoolLocked
                            ? "bg-amber-950/15 border-amber-500/30 text-gray-400 opacity-75"
                            : isEnabled
                            ? "bg-[#161d2d] border-purple-500 text-white shadow-sm ring-1 ring-purple-500/50"
                            : "bg-gray-900/40 border-gray-800/80 text-gray-400 hover:border-gray-700 hover:bg-gray-850"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-8 h-8 rounded-lg ${module.color} flex items-center justify-center text-white shrink-0 shadow-sm`}>
                            <ModIcon size={16} />
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs flex items-center gap-1.5 truncate">
                              <span className="truncate">{module.name}</span>
                              {isLeadsPoolLocked ? (
                                <span className="text-[8px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.2 rounded font-bold shrink-0">
                                  🔒 PAID ONLY
                                </span>
                              ) : isRecommended && (
                                <span className="text-[8px] bg-purple-500/20 text-purple-300 px-1.5 py-0.2 rounded font-mono shrink-0">
                                  Default
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-gray-500 block truncate">{module.category}</span>
                          </div>
                        </div>

                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 ml-2 ${
                          isEnabled ? "bg-purple-600 border-purple-500 text-white" : "border-gray-700 bg-gray-900 text-transparent"
                        }`}>
                          <Check size={12} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Controls */}
        <div className="px-6 py-4 border-t border-gray-800 flex justify-between items-center bg-[#101524] rounded-b-3xl shrink-0">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((step - 1) as any)}
              className="flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-xl text-xs font-bold transition-all"
            >
              <ArrowLeft size={14} /> Back
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-800 text-gray-300 hover:text-white rounded-xl text-xs font-bold"
            >
              Cancel
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((step + 1) as any)}
                className="flex items-center gap-1.5 px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-purple-600/30 transition-all active:scale-95"
              >
                Continue to Step {step + 1} <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalize}
                className="flex items-center gap-1.5 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
              >
                <CheckCircle2 size={16} /> {editingBranch ? "Save & Activate" : "Launch & Activate Entity"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
