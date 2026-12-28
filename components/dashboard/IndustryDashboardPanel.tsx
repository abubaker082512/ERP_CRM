"use client";

import { useEffect, useState, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useBranchContext } from "@/lib/branchContext";
import { getIndustryById, GLOBAL_INDUSTRIES, GlobalIndustryId } from "@/lib/industryTaxonomy";
import {
  SlidersHorizontal,
  Plus,
  ArrowRight,
  X,
  CheckCircle2,
  Dumbbell,
  Stethoscope,
  Hotel,
  Utensils,
  ShoppingBag,
  Briefcase,
  PhoneCall,
  Factory,
  Wrench,
  Building2,
  HardHat,
  Truck,
  GraduationCap,
  HeartHandshake,
  Sprout,
} from "lucide-react";

type KpiBox = { label: string; value: string; sub: string; tone?: string };
type SettingField = { key: string; label: string; type: "text" | "number" | "time"; defaultVal: string | number };

const INDUSTRY_SETTINGS_SCHEMA: Record<string, SettingField[]> = {
  fitness_sports_club: [
    { key: "openTime", label: "Club Opening Time", type: "time", defaultVal: "06:00" },
    { key: "closeTime", label: "Club Closing Time", type: "time", defaultVal: "23:30" },
    { key: "defaultSlotMins", label: "Default Slot Duration (mins)", type: "number", defaultVal: 90 },
    { key: "peakWindow", label: "Peak Hours Window", type: "text", defaultVal: "17:00 - 22:00" },
    { key: "defaultPeakRate", label: "Default Peak Rate", type: "number", defaultVal: 75 },
    { key: "defaultOffPeakRate", label: "Default Off-Peak Rate", type: "number", defaultVal: 50 },
  ],
  healthcare_wellness: [
    { key: "slotMins", label: "Consultation Slot (mins)", type: "number", defaultVal: 30 },
    { key: "roomsCount", label: "Treatment Rooms / Chairs", type: "number", defaultVal: 6 },
    { key: "walkInBuffer", label: "Daily Walk-In Slots Reserved", type: "number", defaultVal: 8 },
  ],
  hospitality_travel: [
    { key: "checkInTime", label: "Standard Check-In Time", type: "time", defaultVal: "14:00" },
    { key: "checkOutTime", label: "Standard Check-Out Time", type: "time", defaultVal: "12:00" },
    { key: "resortTaxPct", label: "Hospitality / Resort Tax (%)", type: "number", defaultVal: 10 },
  ],
  food_beverage: [
    { key: "tablesCount", label: "Dining Tables Count", type: "number", defaultVal: 20 },
    { key: "serviceChargePct", label: "Service Charge (%)", type: "number", defaultVal: 5 },
    { key: "taxPct", label: "Default Sales Tax (%)", type: "number", defaultVal: 8 },
  ],
  retail_supermarket: [
    { key: "lowStockThreshold", label: "Low-Stock Alert Threshold", type: "number", defaultVal: 10 },
    { key: "taxPct", label: "Default POS Tax (%)", type: "number", defaultVal: 5 },
    { key: "receiptFooter", label: "Receipt Footer Message", type: "text", defaultVal: "Thank you for shopping with us!" },
  ],
  professional_services: [
    { key: "defaultHourlyRate", label: "Default Billable Hourly Rate", type: "number", defaultVal: 150 },
    { key: "billingCycle", label: "Default Retainer Cycle", type: "text", defaultVal: "Monthly" },
  ],
  call_center: [
    { key: "bufferSeconds", label: "Default Buyer Buffer (secs)", type: "number", defaultVal: 90 },
    { key: "dailyTargetCalls", label: "Daily Floor Call Target", type: "number", defaultVal: 500 },
  ],
  manufacturing: [
    { key: "defaultScrapPct", label: "Default BOM Scrap (%)", type: "number", defaultVal: 2 },
    { key: "shiftsPerDay", label: "Factory Shifts / Day", type: "number", defaultVal: 2 },
  ],
  automotive_workshop: [
    { key: "serviceBays", label: "Active Service Bays", type: "number", defaultVal: 6 },
    { key: "laborHourlyRate", label: "Mechanic Labor Rate / Hr", type: "number", defaultVal: 85 },
  ],
  real_estate: [
    { key: "lateFeePct", label: "Rent Late Fee (%)", type: "number", defaultVal: 5 },
    { key: "billingDay", label: "Monthly Rent Due Day", type: "number", defaultVal: 1 },
  ],
  construction_contracting: [
    { key: "defaultRetentionPct", label: "Contract Retention (%)", type: "number", defaultVal: 10 },
    { key: "safetyTargetDays", label: "Zero-Incident Streak Target", type: "number", defaultVal: 365 },
  ],
  logistics_wholesale: [
    { key: "defaultCarrier", label: "Primary Dispatch Carrier", type: "text", defaultVal: "Internal Fleet" },
    { key: "dispatchCutoff", label: "Same-Day Dispatch Cutoff", type: "time", defaultVal: "16:00" },
  ],
  education_academies: [
    { key: "activeTerm", label: "Active Academic Term", type: "text", defaultVal: "Spring 2026" },
    { key: "passingGradePct", label: "Passing Grade (%)", type: "number", defaultVal: 60 },
  ],
  ngos: [
    { key: "fiscalYear", label: "Grant Fiscal Year", type: "text", defaultVal: "FY 2026" },
    { key: "adminOverheadCapPct", label: "Max Admin Overhead Cap (%)", type: "number", defaultVal: 15 },
  ],
  agriculture_agritech: [
    { key: "activeSeason", label: "Active Crop / EPC Season", type: "text", defaultVal: "Kharif / Q4" },
    { key: "unitSystem", label: "Weight / Yield Unit", type: "text", defaultVal: "Kg / Metric Tons" },
  ],
};

function getIndustryIcon(industryId: string) {
  switch (industryId) {
    case "fitness_sports_club": return Dumbbell;
    case "healthcare_wellness": return Stethoscope;
    case "hospitality_travel": return Hotel;
    case "food_beverage": return Utensils;
    case "retail_supermarket": return ShoppingBag;
    case "professional_services": return Briefcase;
    case "call_center": return PhoneCall;
    case "manufacturing": return Factory;
    case "automotive_workshop": return Wrench;
    case "real_estate": return Building2;
    case "construction_contracting": return HardHat;
    case "logistics_wholesale": return Truck;
    case "education_academies": return GraduationCap;
    case "ngos": return HeartHandshake;
    case "agriculture_agritech": return Sprout;
    default: return Briefcase;
  }
}

export default function IndustryDashboardPanel() {
  const { activeBranch, getEntityStorageKey, currencySymbol } = useBranchContext();
  const activeIndustryId = (activeBranch?.industryId || "professional_services") as GlobalIndustryId;
  const [previewIndustryId, setPreviewIndustryId] = useState<GlobalIndustryId>(activeIndustryId);

  useEffect(() => {
    setPreviewIndustryId(activeIndustryId);
  }, [activeIndustryId]);

  const industryId = previewIndustryId;
  const industry = getIndustryById(industryId);
  const Icon = getIndustryIcon(industryId);

  const [opsData, setOpsData] = useState<any>({});
  const [localSnapshot, setLocalSnapshot] = useState<Record<string, any[]>>({});
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddCourtOpen, setIsAddCourtOpen] = useState(false);
  const [newCourtName, setNewCourtName] = useState("");
  const [newCourtType, setNewCourtType] = useState<"Padel" | "Tennis" | "Squash" | "Badminton" | "Pickleball" | "Futsal / Turf" | "CrossFit Arena">("Padel");
  const [newCourtRate, setNewCourtRate] = useState(75);
  const [toast, setToast] = useState("");

  const readLocalArr = (suffix: string): any[] => {
    try {
      const raw = localStorage.getItem(getEntityStorageKey(suffix));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  };

  useEffect(() => {
    if (!activeBranch?.id) return;
    const keys = [
      "club_courts", "club_members", "inventory_products", "pos_orders", "pos_tables",
      "projects_list", "project_timesheets", "call_center_leads", "mrp_orders",
      "automotive_jobs", "real_estate_units", "education_students", "ngo_programs", "appointments"
    ];
    const snap: Record<string, any[]> = {};
    keys.forEach((k) => { snap[k] = readLocalArr(k); });
    setLocalSnapshot(snap);

    const schema = INDUSTRY_SETTINGS_SCHEMA[industryId] || [];
    const defaults: Record<string, any> = {};
    schema.forEach((f) => { defaults[f.key] = f.defaultVal; });
    try {
      const savedSet = localStorage.getItem(getEntityStorageKey("industry_settings"));
      if (savedSet) {
        setSettings({ ...defaults, ...JSON.parse(savedSet) });
      } else {
        setSettings(defaults);
      }
    } catch {
      setSettings(defaults);
    }

    let email = "";
    try { email = JSON.parse(localStorage.getItem("user") || "{}").email || ""; } catch {}
    fetch(`/api/industry-ops?company_id=${encodeURIComponent(activeBranch.id)}&email=${encodeURIComponent(email)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success) {
          setOpsData(d);
          if (d.industrySettings && Object.keys(d.industrySettings).length > 0) {
            setSettings((prev) => ({ ...defaults, ...prev, ...d.industrySettings }));
          }
        }
      })
      .catch(() => {});
  }, [activeBranch?.id, industryId]);

  const courts = useMemo(() => {
    const apiCourts = Array.isArray(opsData?.clubCourts) && opsData.clubCourts.length > 0 ? opsData.clubCourts : null;
    return apiCourts || localSnapshot.club_courts || [];
  }, [opsData, localSnapshot]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBranch) return;
    localStorage.setItem(getEntityStorageKey("industry_settings"), JSON.stringify(settings));
    let email = "";
    try { email = JSON.parse(localStorage.getItem("user") || "{}").email || ""; } catch {}
    fetch("/api/industry-ops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_industry_settings",
        company_id: activeBranch.id,
        email,
        settings,
      }),
    }).catch(() => {});
    setIsSettingsOpen(false);
    setToast(`${industry.name} settings saved!`);
    setTimeout(() => setToast(""), 3500);
  };

  const handleQuickAddCourt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourtName.trim() || !activeBranch) return;
    const added = {
      id: `crt-${Date.now()}`,
      name: newCourtName.trim(),
      type: newCourtType,
      surface: newCourtType === "Padel" ? "Panoramic Glass" : "Hard Court",
      location: "Indoor",
      hourlyRatePeak: Number(newCourtRate) || 75,
      hourlyRateOffPeak: Math.round((Number(newCourtRate) || 75) * 0.7),
      status: "available",
    };
    const next = [...courts, added];
    localStorage.setItem(getEntityStorageKey("club_courts"), JSON.stringify(next));
    setLocalSnapshot((prev) => ({ ...prev, club_courts: next }));
    setOpsData((prev: any) => ({ ...prev, clubCourts: next }));
    let email = "";
    try { email = JSON.parse(localStorage.getItem("user") || "{}").email || ""; } catch {}
    fetch("/api/industry-ops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save_collection", company_id: activeBranch.id, email, domain: "club_courts", items: next }),
    }).catch(() => {});
    setNewCourtName("");
    setIsAddCourtOpen(false);
    setToast(`Added court "${added.name}" (${added.type})`);
    setTimeout(() => setToast(""), 3500);
  };

  // Compute industry-specific KPIs & primary CTA route
  const { kpis, primaryHref, primaryLabel } = useMemo((): { kpis: KpiBox[]; primaryHref: string; primaryLabel: string } => {
    const prods = localSnapshot.inventory_products || [];
    const lowStock = prods.filter((p: any) => p.productType !== "service" && Number(p.quantity ?? p.qty ?? 0) <= Number(p.min_quantity ?? settings.lowStockThreshold ?? 5)).length;
    const appts = (Array.isArray(opsData?.appointments) && opsData.appointments.length > 0 ? opsData.appointments : localSnapshot.appointments) || [];
    const projects = (Array.isArray(opsData?.projects) && opsData.projects.length > 0 ? opsData.projects : localSnapshot.projects_list) || [];
    const timesheets = localSnapshot.project_timesheets || [];
    const units = (Array.isArray(opsData?.reUnits) && opsData.reUnits.length > 0 ? opsData.reUnits : localSnapshot.real_estate_units) || [];
    const mfg = (Array.isArray(opsData?.mrpOrders) && opsData.mrpOrders.length > 0 ? opsData.mrpOrders : localSnapshot.mrp_orders) || [];
    const jobs = (Array.isArray(opsData?.autoJobs) && opsData.autoJobs.length > 0 ? opsData.autoJobs : localSnapshot.automotive_jobs) || [];
    const students = (Array.isArray(opsData?.eduStudents) && opsData.eduStudents.length > 0 ? opsData.eduStudents : localSnapshot.education_students) || [];
    const grants = (Array.isArray(opsData?.ngoPrograms) && opsData.ngoPrograms.length > 0 ? opsData.ngoPrograms : localSnapshot.ngo_programs) || [];
    const posOrders = localSnapshot.pos_orders || [];
    const ccLeads = localSnapshot.call_center_leads || [];

    switch (industryId) {
      case "fitness_sports_club": {
        const total = courts.length;
        const booked = courts.filter((c: any) => c.status === "booked").length;
        const free = courts.filter((c: any) => c.status === "available").length;
        const walkIns = courts.filter((c: any) => c.status === "booked" && c.currentBooking?.bookingType === "walk_in").length;
        const membersCount = (Array.isArray(opsData?.clubMembers) && opsData.clubMembers.length > 0 ? opsData.clubMembers : localSnapshot.club_members || []).length;
        return {
          primaryHref: "/club",
          primaryLabel: "Manage Courts & Walk-Ins",
          kpis: [
            { label: "Total Courts", value: String(total), sub: `${settings.openTime || "06:00"} – ${settings.closeTime || "23:30"}`, tone: "text-white" },
            { label: "Free Courts Now", value: String(free), sub: "Ready for Walk-In / Play", tone: "text-emerald-400" },
            { label: "Current Bookings", value: String(booked), sub: `${total > 0 ? Math.round((booked / total) * 100) : 0}% Occupancy`, tone: "text-amber-400" },
            { label: "Walk-Ins Today", value: String(walkIns), sub: `${membersCount} Active Members`, tone: "text-cyan-400" },
          ],
        };
      }
      case "healthcare_wellness": {
        const walkInQ = appts.filter((a: any) => a.type === "walk_in" || a.status === "waiting").length;
        const completed = appts.filter((a: any) => a.status === "completed").length;
        return {
          primaryHref: "/appointments",
          primaryLabel: "Open Patient Schedule",
          kpis: [
            { label: "Appointments", value: String(appts.length), sub: `${settings.slotMins || 30}m default slot`, tone: "text-white" },
            { label: "Walk-In Queue", value: String(walkInQ), sub: `${settings.roomsCount || 6} Rooms / Chairs`, tone: "text-cyan-400" },
            { label: "Completed Visits", value: String(completed), sub: "Billed & Closed", tone: "text-emerald-400" },
            { label: "Walk-In Buffer", value: String(settings.walkInBuffer || 8), sub: "Daily reserved slots", tone: "text-purple-400" },
          ],
        };
      }
      case "hospitality_travel": {
        const occ = units.filter((u: any) => u.status === "occupied" || u.occupied).length;
        const avail = Math.max(0, units.length - occ);
        return {
          primaryHref: "/real-estate",
          primaryLabel: "Open Hotel & Room Matrix",
          kpis: [
            { label: "Total Rooms / Units", value: String(units.length), sub: `Check-in ${settings.checkInTime || "14:00"}`, tone: "text-white" },
            { label: "Occupied Now", value: String(occ), sub: `${units.length > 0 ? Math.round((occ / units.length) * 100) : 0}% Occupancy`, tone: "text-amber-400" },
            { label: "Available Rooms", value: String(avail), sub: "Ready for Check-In", tone: "text-emerald-400" },
            { label: "POS / Room Orders", value: String(posOrders.length), sub: `Resort Tax ${settings.resortTaxPct ?? 10}%`, tone: "text-cyan-400" },
          ],
        };
      }
      case "food_beverage":
        return {
          primaryHref: "/pos",
          primaryLabel: "Open Restaurant POS & KDS",
          kpis: [
            { label: "Dining Tables", value: String(settings.tablesCount || 20), sub: "Configured Floor Plan", tone: "text-white" },
            { label: "POS / Table Orders", value: String(posOrders.length), sub: "Live Front-of-House", tone: "text-emerald-400" },
            { label: "Recipe / Stock SKUs", value: String(prods.length), sub: `${lowStock} Low-Stock Alerts`, tone: "text-amber-400" },
            { label: "Service + Tax", value: `${settings.serviceChargePct ?? 5}% / ${settings.taxPct ?? 8}%`, sub: "POS Billing Rules", tone: "text-cyan-400" },
          ],
        };
      case "retail_supermarket":
        return {
          primaryHref: "/pos",
          primaryLabel: "Open Counter POS",
          kpis: [
            { label: "Catalog SKUs", value: String(prods.length), sub: "Tracked in Inventory", tone: "text-white" },
            { label: "Low-Stock Alerts", value: String(lowStock), sub: `Threshold <= ${settings.lowStockThreshold || 10}`, tone: lowStock > 0 ? "text-amber-400" : "text-emerald-400" },
            { label: "POS Receipts", value: String(posOrders.length), sub: "Counter Checkouts", tone: "text-cyan-400" },
            { label: "Default Tax Rate", value: `${settings.taxPct ?? 5}%`, sub: "Applied at Register", tone: "text-purple-400" },
          ],
        };
      case "professional_services": {
        const hrs = timesheets.reduce((s: number, t: any) => s + Number(t.duration || 0), 0);
        return {
          primaryHref: "/project",
          primaryLabel: "Open Projects & Timesheets",
          kpis: [
            { label: "Active Projects", value: String(projects.length), sub: `${settings.billingCycle || "Monthly"} Cycle`, tone: "text-white" },
            { label: "Billable Hours", value: `${hrs.toFixed(1)}h`, sub: `@ ${currencySymbol}${settings.defaultHourlyRate || 150}/hr`, tone: "text-emerald-400" },
            { label: "Client Bookings", value: String(appts.length), sub: "Scheduled Calls", tone: "text-cyan-400" },
            { label: "Service SKUs", value: String(prods.filter((p: any) => p.productType === "service").length), sub: "Catalog Services", tone: "text-purple-400" },
          ],
        };
      }
      case "call_center": {
        const contacted = ccLeads.filter((l: any) => (l.callsCount || 0) > 0 || (l.disposition && l.disposition !== "New")).length;
        return {
          primaryHref: "/call-center",
          primaryLabel: "Open Call Center Floor",
          kpis: [
            { label: "Dialer Leads", value: String(ccLeads.length), sub: `Target ${settings.dailyTargetCalls || 500}/day`, tone: "text-white" },
            { label: "Contacted", value: String(contacted), sub: `${ccLeads.length > 0 ? Math.round((contacted / ccLeads.length) * 100) : 0}% Contact Rate`, tone: "text-emerald-400" },
            { label: "Buyer Buffer", value: `${settings.bufferSeconds || 90}s`, sub: "Qualification Threshold", tone: "text-cyan-400" },
            { label: "Closed Won", value: String(ccLeads.filter((l: any) => l.disposition === "Closed Won").length), sub: "Transfers / Sales", tone: "text-purple-400" },
          ],
        };
      }
      case "manufacturing":
        return {
          primaryHref: "/manufacturing",
          primaryLabel: "Open Manufacturing & MRP",
          kpis: [
            { label: "Manufacturing Orders", value: String(mfg.length), sub: `${settings.shiftsPerDay || 2} Shifts / Day`, tone: "text-white" },
            { label: "In Production", value: String(mfg.filter((m: any) => m.status === "in_progress").length), sub: "Active Work Centers", tone: "text-amber-400" },
            { label: "Completed MOs", value: String(mfg.filter((m: any) => m.status === "done").length), sub: "Stocked to Warehouse", tone: "text-emerald-400" },
            { label: "Raw Material Alerts", value: String(lowStock), sub: `Scrap Allowance ${settings.defaultScrapPct ?? 2}%`, tone: "text-cyan-400" },
          ],
        };
      case "automotive_workshop":
        return {
          primaryHref: "/automotive",
          primaryLabel: "Open Garage Job Cards",
          kpis: [
            { label: "Active Job Cards", value: String(jobs.length), sub: `${settings.serviceBays || 6} Service Bays`, tone: "text-white" },
            { label: "In Diagnostics / Bay", value: String(jobs.filter((j: any) => j.status !== "ready" && j.status !== "delivered").length), sub: "Vehicles in Shop", tone: "text-amber-400" },
            { label: "Ready for Pickup", value: String(jobs.filter((j: any) => j.status === "ready").length), sub: "Completed Repairs", tone: "text-emerald-400" },
            { label: "Labor Rate", value: `${currencySymbol}${settings.laborHourlyRate || 85}/hr`, sub: "Standard Bay Rate", tone: "text-cyan-400" },
          ],
        };
      case "real_estate": {
        const occ = units.filter((u: any) => u.status === "occupied" || u.occupied).length;
        return {
          primaryHref: "/real-estate",
          primaryLabel: "Open Property Portfolio",
          kpis: [
            { label: "Total Units", value: String(units.length), sub: `Rent Day #${settings.billingDay || 1}`, tone: "text-white" },
            { label: "Occupied Units", value: String(occ), sub: `${units.length > 0 ? Math.round((occ / units.length) * 100) : 0}% Occupancy`, tone: "text-emerald-400" },
            { label: "Vacant Units", value: String(Math.max(0, units.length - occ)), sub: "Available to Lease", tone: "text-amber-400" },
            { label: "Late Fee Rule", value: `${settings.lateFeePct ?? 5}%`, sub: "Auto-Invoice Policy", tone: "text-cyan-400" },
          ],
        };
      }
      case "construction_contracting":
        return {
          primaryHref: "/project",
          primaryLabel: "Open Sites & AIA Draws",
          kpis: [
            { label: "Active Job Sites", value: String(projects.length), sub: "Contracts Tracked", tone: "text-white" },
            { label: "Timesheet Logs", value: String(timesheets.length), sub: "Crew Hours Logged", tone: "text-emerald-400" },
            { label: "Site Materials", value: String(prods.length), sub: `${lowStock} Reorder Alerts`, tone: "text-amber-400" },
            { label: "Retention Rate", value: `${settings.defaultRetentionPct ?? 10}%`, sub: "AIA Progress Default", tone: "text-cyan-400" },
          ],
        };
      case "logistics_wholesale":
        return {
          primaryHref: "/inventory",
          primaryLabel: "Open Warehouses & Dispatch",
          kpis: [
            { label: "Active SKUs", value: String(prods.length), sub: "Across Warehouses", tone: "text-white" },
            { label: "Low-Stock Alerts", value: String(lowStock), sub: "Replenish Needed", tone: "text-amber-400" },
            { label: "Primary Carrier", value: String(settings.defaultCarrier || "Internal Fleet"), sub: `Cutoff ${settings.dispatchCutoff || "16:00"}`, tone: "text-cyan-400" },
            { label: "Client Bookings", value: String(appts.length), sub: "Dock Slots", tone: "text-emerald-400" },
          ],
        };
      case "education_academies": {
        const paid = students.filter((s: any) => s.feeStatus === "paid" || s.paid).length;
        return {
          primaryHref: "/education",
          primaryLabel: "Open Courses & Students",
          kpis: [
            { label: "Enrolled Students", value: String(students.length), sub: String(settings.activeTerm || "Spring 2026"), tone: "text-white" },
            { label: "Tuition Collected", value: `${students.length > 0 ? Math.round((paid / students.length) * 100) : 0}%`, sub: `${paid} Paid Profiles`, tone: "text-emerald-400" },
            { label: "Pending Fees", value: String(Math.max(0, students.length - paid)), sub: "Follow-up Due", tone: "text-amber-400" },
            { label: "Passing Grade", value: `${settings.passingGradePct ?? 60}%`, sub: "Academic Standard", tone: "text-cyan-400" },
          ],
        };
      }
      case "ngos":
        return {
          primaryHref: "/ngos",
          primaryLabel: "Open Grants & Aid Hub",
          kpis: [
            { label: "Active Grants / Programs", value: String(grants.length), sub: String(settings.fiscalYear || "FY 2026"), tone: "text-white" },
            { label: "Relief Kit SKUs", value: String(prods.length), sub: "Field Inventory", tone: "text-emerald-400" },
            { label: "Admin Overhead Cap", value: `${settings.adminOverheadCapPct ?? 15}%`, sub: "Compliance Limit", tone: "text-cyan-400" },
            { label: "Field Tasks", value: String(projects.length), sub: "Active Initiatives", tone: "text-purple-400" },
          ],
        };
      case "agriculture_agritech":
      default:
        return {
          primaryHref: "/manufacturing",
          primaryLabel: "Open Batches & Field Ops",
          kpis: [
            { label: "Active Batches / MOs", value: String(mfg.length), sub: String(settings.activeSeason || "Current Season"), tone: "text-white" },
            { label: "Field Projects", value: String(projects.length), sub: "Solar / Farm Sites", tone: "text-emerald-400" },
            { label: "Inputs & Yield SKUs", value: String(prods.length), sub: `${lowStock} Input Alerts`, tone: "text-amber-400" },
            { label: "Unit System", value: String(settings.unitSystem || "Kg / Tons"), sub: "Yield Standard", tone: "text-cyan-400" },
          ],
        };
    }
  }, [industryId, courts, localSnapshot, opsData, settings, currencySymbol]);

  const schemaFields = INDUSTRY_SETTINGS_SCHEMA[industryId] || [];

  return (
    <div className="bg-[#0B1120] border border-purple-500/30 rounded-3xl p-5 shadow-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300">
            <Icon size={20} />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
              Pre-Built Industry Command Center {previewIndustryId !== activeIndustryId ? "• Preview Mode" : ""}
            </div>
            <h2 className="text-base font-black text-white">{industry.name}</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Preview Pre-Built Industry Dashboard"
            value={previewIndustryId}
            onChange={(e) => setPreviewIndustryId(e.target.value as GlobalIndustryId)}
            className="px-3 py-1.5 rounded-xl bg-[#0F172A] border border-white/15 text-xs font-bold text-cyan-300 outline-none focus:border-purple-500 cursor-pointer"
          >
            {GLOBAL_INDUSTRIES.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.name}{ind.id === activeIndustryId ? " (Active)" : ""}
              </option>
            ))}
          </select>
          {industryId === "fitness_sports_club" && (
            <button
              type="button"
              onClick={() => setIsAddCourtOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/40 text-emerald-300 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
            >
              <Plus size={14} /> Add Court
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-gray-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
          >
            <SlidersHorizontal size={14} className="text-cyan-400" /> Industry Settings
          </button>
          <Link
            href={primaryHref}
            className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
          >
            <span>{primaryLabel}</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {toast && (
        <div className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 size={14} /> {toast}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="p-3.5 rounded-2xl bg-black/30 border border-white/10">
            <div className="text-[11px] font-bold uppercase text-gray-400">{k.label}</div>
            <div className={`text-xl font-black mt-1 ${k.tone || "text-white"}`}>{k.value}</div>
            <div className="text-[11px] text-gray-400 mt-0.5">{k.sub}</div>
          </div>
        ))}
      </div>

      {industryId === "fitness_sports_club" && courts.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {courts.map((c: any) => (
            <Link
              key={c.id}
              href="/club"
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                c.status === "available"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20"
                  : c.currentBooking?.bookingType === "walk_in"
                  ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                  : "bg-amber-500/10 border-amber-500/30 text-amber-300"
              }`}
            >
              <span>{c.name}</span>
              <span className="text-[10px] uppercase opacity-80">
                ({c.type} · {c.status === "available" ? "Free" : c.currentBooking?.bookingType === "walk_in" ? "Walk-In" : "Booked"})
              </span>
            </Link>
          ))}
        </div>
      )}

      {/* Industry Settings Modal (Portaled to body to avoid backdrop-blur stacking traps) */}
      {isSettingsOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#0F172A] border border-purple-500/40 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-cyan-400" /> {industry.name} Settings
              </h3>
              <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSettings} className="space-y-3 text-xs">
              {schemaFields.map((f) => (
                <div key={f.key}>
                  <label className="block font-bold text-gray-300 mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    value={settings[f.key] ?? f.defaultVal}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4 py-2 rounded-xl text-gray-400 hover:text-white font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold cursor-pointer"
                >
                  Save Industry Settings
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Quick Add Court Modal (Padel / Sports Club) */}
      {isAddCourtOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#0F172A] border border-emerald-500/40 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Dumbbell size={16} className="text-emerald-400" /> Quick Add Court / Bay
              </h3>
              <button onClick={() => setIsAddCourtOpen(false)} className="text-gray-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleQuickAddCourt} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-300 mb-1">Court Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Padel Court 4 (Outdoor)"
                  value={newCourtName}
                  onChange={(e) => setNewCourtName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-300 mb-1">Sport / Court Type</label>
                  <select
                    value={newCourtType}
                    onChange={(e) => setNewCourtType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white"
                  >
                    <option value="Padel">Padel</option>
                    <option value="Tennis">Tennis</option>
                    <option value="Squash">Squash</option>
                    <option value="Badminton">Badminton</option>
                    <option value="Pickleball">Pickleball</option>
                    <option value="Futsal / Turf">Futsal / Turf</option>
                    <option value="CrossFit Arena">CrossFit Arena</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-300 mb-1">Peak Rate / Hr ({currencySymbol})</label>
                  <input
                    type="number"
                    min={1}
                    value={newCourtRate}
                    onChange={(e) => setNewCourtRate(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAddCourtOpen(false)}
                  className="px-4 py-2 rounded-xl text-gray-400 hover:text-white font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                >
                  Add Court
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
