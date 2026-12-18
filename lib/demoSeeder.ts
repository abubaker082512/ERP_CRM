import { getIndustryById, GlobalIndustryId } from "./industryTaxonomy";
import type { BusinessBranch } from "./branchContext";

export type DemoSeedBundle = {
  branches: BusinessBranch[];
  collectionsByBranch: Record<string, Record<string, any[]>>;
  workspaceStateByBranch: Record<string, Record<string, any>>;
};

function isoDaysAgo(days: number, hour = 10): string {
  const d = new Date(Date.now() - days * 86400000);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

function dateDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
}

function buildBranch(
  id: string,
  name: string,
  code: string,
  industryId: GlobalIndustryId,
  subSector: string,
  operationMode: string,
  location: string,
  isPrimary: boolean,
  ownerId: string
): BusinessBranch {
  const ind = getIndustryById(industryId);
  return {
    id,
    name,
    code,
    industryId,
    subSector,
    operationMode,
    location,
    currency: "$ USD",
    enabledModules: Array.from(new Set([...ind.defaultModules, "/settings"])),
    sharingRules: {
      shareEmployees: false,
      shareCustomers: false,
      shareInventory: false,
      shareAccounting: false,
      shareVendors: false,
    },
    createdAt: isoDaysAgo(30),
    isPrimary,
    ownerId,
    accountType: "company",
    entityType: "company",
  };
}

export function buildSuperAdminDemoBundle(ownerId: string, ownerEmail: string): DemoSeedBundle {
  const consultingId = "DEMO-ADMIN-CONSULTING";
  const retailId = "DEMO-ADMIN-RETAIL";
  const callCenterId = "DEMO-ADMIN-CALLCENTER";
  const mfgId = "DEMO-ADMIN-MFG";

  const branches: BusinessBranch[] = [
    buildBranch(
      consultingId,
      "Apex Strategy Partners",
      "ASP",
      "professional_services",
      "Management Consulting",
      "fixed_milestone",
      "New York, NY",
      true,
      ownerId
    ),
    buildBranch(
      retailId,
      "MetroFresh Retail & POS",
      "MFR",
      "retail_supermarket",
      "Supermarket & Grocery",
      "omnichannel",
      "Chicago, IL",
      false,
      ownerId
    ),
    buildBranch(
      callCenterId,
      "NovaVoice BPO & Call Center",
      "NVB",
      "call_center",
      "Outbound & Inbound BPO",
      "hybrid_bpo",
      "Austin, TX",
      false,
      ownerId
    ),
    buildBranch(
      mfgId,
      "PrecisionForge Manufacturing",
      "PFM",
      "manufacturing",
      "Discrete Assembly",
      "make_to_order",
      "Detroit, MI",
      false,
      ownerId
    ),
  ];

  // 1. CONSULTING DATA
  const consultingTeam = [
    { id: "USR-C01", empCode: "ASP-0001", name: "Platform Demo Owner", email: ownerEmail, role: "Owner", department: "Executive", companyIds: [consultingId], reportsToId: null, dataScope: "company", allowedModules: ["*"], type: "full_time", status: "active", twoFactorEnabled: true, avatarBg: "bg-purple-600", lastActive: "Just now", joinedAt: dateDaysAgo(180), title: "Managing Partner" },
    { id: "USR-C02", empCode: "ASP-0002", name: "Elena Vance", email: "elena.vance@apexdemo.io", role: "Manager", department: "Strategy Advisory", companyIds: [consultingId], reportsToId: "USR-C01", dataScope: "team", allowedModules: ["crm", "sales", "project", "timesheets", "tasks", "reports"], type: "full_time", status: "active", twoFactorEnabled: true, avatarBg: "bg-cyan-600", lastActive: "5m ago", joinedAt: dateDaysAgo(120), title: "Principal Consultant" },
    { id: "USR-C03", empCode: "ASP-0003", name: "Marcus Chen", email: "marcus.chen@apexdemo.io", role: "Specialist", department: "Digital Transformation", companyIds: [consultingId], reportsToId: "USR-C02", dataScope: "own", allowedModules: ["crm", "project", "timesheets", "tasks"], type: "full_time", status: "active", twoFactorEnabled: false, avatarBg: "bg-emerald-600", lastActive: "12m ago", joinedAt: dateDaysAgo(90), title: "Senior Solutions Architect" },
  ];
  const consultingProducts = [
    { id: "prod_c1", name: "Executive Strategy Retainer", sku: "SVC-STRAT-01", productType: "service", quantity: 0, uom: "Hours", min_quantity: 0, unit_price: 280, cost_price: 110, category: "Advisory Services", warehouse: "Remote Delivery", status: "in_stock" },
    { id: "prod_c2", name: "ERP Architecture Workshop", sku: "SVC-ERP-02", productType: "service", quantity: 0, uom: "Days", min_quantity: 0, unit_price: 2400, cost_price: 900, category: "Implementation", warehouse: "Remote Delivery", status: "in_stock" },
    { id: "prod_c3", name: "Enterprise Tablet & Field Kit", sku: "HW-KIT-03", productType: "stockable", quantity: 18, uom: "Sets", min_quantity: 5, unit_price: 950, cost_price: 520, category: "Hardware & Devices", warehouse: "HQ Storage", status: "in_stock" },
  ];
  const consultingCrm = [
    { id: "crm_c1", name: "Northstar Logistics — ERP Rollout", type: "opportunity", expected_revenue: 48000, status: "won", probability: 100, contact_name: "David Ross", email: "d.ross@northstar.io", phone: "+1 212-555-0141", created_at: isoDaysAgo(14) },
    { id: "crm_c2", name: "Meridian Health — AI Automation", type: "opportunity", expected_revenue: 32500, status: "proposition", probability: 75, contact_name: "Dr. Priya Nair", email: "priya@meridian.org", phone: "+1 212-555-0188", created_at: isoDaysAgo(6) },
    { id: "crm_c3", name: "BluePeak Capital — BI Dashboard", type: "opportunity", expected_revenue: 18500, status: "qualified", probability: 55, contact_name: "Hannah Cole", email: "hcole@bluepeak.vc", phone: "+1 212-555-0122", created_at: isoDaysAgo(3) },
    { id: "crm_c4", name: "Vanguard Legal — Cloud Migration", type: "lead", expected_revenue: 24000, status: "new", probability: 25, contact_name: "Arthur Pendelton", email: "arthur@vanguardlaw.com", phone: "+1 212-555-0190", created_at: isoDaysAgo(1) },
  ];
  const consultingSales = [
    { id: "so_c1", name: "SO-2026-8801", customer_name: "Northstar Logistics", industryId: "professional_services", channel: "Direct Sales", state: "paid", invoiceNumber: "INV/2026/8801", amount_total: 28500, amountPaid: 28500, date_order: isoDaysAgo(12), created_at: isoDaysAgo(12), lines: [{ sku: "SVC-ERP-02", name: "ERP Architecture Workshop", quantity: 10, uom: "Days", unitPrice: 2400, subtotal: 24000 }, { sku: "HW-KIT-03", name: "Enterprise Tablet & Field Kit", quantity: 5, uom: "Sets", unitPrice: 900, subtotal: 4500 }] },
    { id: "so_c2", name: "SO-2026-8802", customer_name: "Meridian Health", industryId: "professional_services", channel: "Direct Sales", state: "sale", amount_total: 14000, amountPaid: 0, date_order: isoDaysAgo(4), created_at: isoDaysAgo(4), lines: [{ sku: "SVC-STRAT-01", name: "Executive Strategy Retainer", quantity: 50, uom: "Hours", unitPrice: 280, subtotal: 14000 }] },
    { id: "so_c3", name: "QT-2026-8803", customer_name: "BluePeak Capital", industryId: "professional_services", channel: "Direct Sales", state: "draft", amount_total: 18500, amountPaid: 0, date_order: isoDaysAgo(1), created_at: isoDaysAgo(1), lines: [{ sku: "SVC-ERP-02", name: "ERP Architecture Workshop", quantity: 7, uom: "Days", unitPrice: 2400, subtotal: 16800 }] },
  ];
  const consultingInvoices = [
    { id: "inv_c1", number: "INV/2026/8801", reference: "SO-2026-8801", partner: "Northstar Logistics", customer_name: "Northstar Logistics", amount: 28500, status: "paid", date: dateDaysAgo(11), created_at: isoDaysAgo(11) },
    { id: "inv_c2", number: "INV/2026/8802", reference: "SO-2026-8802", partner: "Meridian Health", customer_name: "Meridian Health", amount: 7000, status: "open", date: dateDaysAgo(2), created_at: isoDaysAgo(2) },
  ];
  const consultingPurchases = [
    { id: "po_c1", poNumber: "PO-2026-301", vendorName: "CloudScale Infrastructure Partners", warehouse: "HQ Storage", status: "billed", billNumber: "BILL/2026/301", amount_total: 4200, totalAmount: 4200, created_at: isoDaysAgo(9), lines: [{ sku: "HW-KIT-03", name: "Enterprise Tablet & Field Kit", quantity: 8, uom: "Sets", unitCost: 525 }] },
  ];
  const consultingBills = [
    { id: "bill_c1", number: "BILL/2026/301", reference: "PO-2026-301", vendor: "CloudScale Infrastructure Partners", vendor_name: "CloudScale Infrastructure Partners", amount: 4200, status: "posted", date: dateDaysAgo(8), created_at: isoDaysAgo(8) },
  ];
  const consultingProjects = [
    { id: "prj_c1", name: "Northstar ERP Transformation", client: "Northstar Logistics", manager: "Elena Vance", budget: 48000, spent: 21400, progress: 65, status: "active", deadline: dateDaysAgo(-30) },
    { id: "prj_c2", name: "Meridian AI Workflow Discovery", client: "Meridian Health", manager: "Marcus Chen", budget: 32500, spent: 8200, progress: 35, status: "active", deadline: dateDaysAgo(-45) },
  ];
  const consultingTimesheets = [
    { id: "TS/101", date: dateDaysAgo(2), employee: "Elena Vance", project: "Northstar ERP Transformation", task: "Chart of Accounts & RBAC Design", description: "Workshop with CFO & Finance Controller", duration: 6.5, is_automated: false },
    { id: "TS/102", date: dateDaysAgo(1), employee: "Marcus Chen", project: "Meridian AI Workflow Discovery", task: "API & Automation Mapping", description: "Configured CRM-to-Invoice trigger", duration: 5.0, is_automated: true },
  ];
  const consultingTasks = [
    { id: "tsk_c1", title: "Finalize Northstar Phase 2 Sign-off", assignee: "Elena Vance", priority: "High", status: "in_progress", dueDate: dateDaysAgo(-5), project: "Northstar ERP Transformation" },
    { id: "tsk_c2", title: "Deliver Meridian Architecture Blueprint", assignee: "Marcus Chen", priority: "Medium", status: "todo", dueDate: dateDaysAgo(-8), project: "Meridian AI Workflow Discovery" },
  ];
  const consultingApprovals = [
    { id: "apr_c1", module: "sales_discount", title: "10% Enterprise Retainer Discount — BluePeak Capital", requestedBy: "Elena Vance", amount: 1850, status: "pending", createdAt: isoDaysAgo(1), recordVersion: 1 },
    { id: "apr_c2", module: "expense", title: "Client Onsite Travel — Northstar HQ", requestedBy: "Marcus Chen", amount: 640, status: "approved", createdAt: isoDaysAgo(5), recordVersion: 2 },
  ];
  const consultingAutomations = [
    { id: "auto_c1", name: "Won Deal -> Auto-Create Draft Invoice", trigger: "crm_deal_won", action: "create_draft_invoice", enabled: true, createdAt: isoDaysAgo(20), lastRunAt: isoDaysAgo(2) },
    { id: "auto_c2", name: "Web Form Lead -> Create Project Kickoff Task", trigger: "form_lead_received", action: "create_project_task", enabled: true, createdAt: isoDaysAgo(15) },
  ];

  // 2. RETAIL / POS DATA
  const retailProducts = [
    { id: "prod_r1", name: "Organic Whole Milk 1L", sku: "8901001", productType: "stockable", quantity: 140, uom: "Units", min_quantity: 30, unit_price: 4.5, cost_price: 2.4, category: "Dairy & Fresh", warehouse: "Main Storefront", status: "in_stock" },
    { id: "prod_r2", name: "Arabica Espresso Beans 1kg", sku: "8901002", productType: "stockable", quantity: 48, uom: "Packs", min_quantity: 15, unit_price: 24.0, cost_price: 12.5, category: "Beverages", warehouse: "Main Storefront", status: "in_stock" },
    { id: "prod_r3", name: "Artisan Sourdough Loaf", sku: "8901003", productType: "stockable", quantity: 12, uom: "Pcs", min_quantity: 15, unit_price: 6.5, cost_price: 2.8, category: "Bakery", warehouse: "Main Storefront", status: "low_stock" },
    { id: "prod_r4", name: "Smart POS Barcode Scanner", sku: "8901004", productType: "stockable", quantity: 9, uom: "Units", min_quantity: 3, unit_price: 149.0, cost_price: 78.0, category: "Store Equipment", warehouse: "Central Warehouse", status: "in_stock" },
  ];
  const retailSales = [
    { id: "so_r1", name: "POS-2026-901", customer_name: "Walk-in Customer #441", channel: "POS Counter", state: "paid", amount_total: 184.5, date_order: isoDaysAgo(0, 9), created_at: isoDaysAgo(0, 9) },
    { id: "so_r2", name: "SO-2026-902", customer_name: "Oakwood Cafe Group", channel: "Wholesale B2B", state: "paid", invoiceNumber: "INV/2026/902", amount_total: 3420, date_order: isoDaysAgo(3), created_at: isoDaysAgo(3) },
  ];
  const retailPurchases = [
    { id: "po_r1", poNumber: "PO-2026-410", vendorName: "Midwest Dairy & Roasters Co.", warehouse: "Main Storefront", status: "billed", billNumber: "BILL/2026/410", amount_total: 1280, totalAmount: 1280, created_at: isoDaysAgo(5) },
  ];
  const retailBills = [
    { id: "bill_r1", number: "BILL/2026/410", reference: "PO-2026-410", vendor: "Midwest Dairy & Roasters Co.", vendor_name: "Midwest Dairy & Roasters Co.", amount: 1280, status: "posted", date: dateDaysAgo(4), created_at: isoDaysAgo(4) },
  ];

  // 3. CALL CENTER / BPO DATA
  const ccCampaigns = [
    { id: "cmp_bpo1", name: "Final Expense Inbound", buyerName: "Apex Direct Buyers", payoutPerCall: 45, bufferSeconds: 90, status: "active" },
    { id: "cmp_bpo2", name: "Medicare Advantage Transfers", buyerName: "Summit Lead Exchange", payoutPerCall: 62, bufferSeconds: 120, status: "active" },
  ];
  const ccLeads = [
    { id: "cc_1", name: "Robert Miller", phone: "+1 512-555-0101", state: "TX", campaignId: "cmp_bpo1", disposition: "Closed Won", callsCount: 2, callDurationSec: 245, assignedTo: "Agent Sarah", created_at: isoDaysAgo(0, 9) },
    { id: "cc_2", name: "Linda Jenkins", phone: "+1 512-555-0102", state: "FL", campaignId: "cmp_bpo2", disposition: "Qualified", callsCount: 1, callDurationSec: 198, assignedTo: "Closer Mike", created_at: isoDaysAgo(0, 10) },
    { id: "cc_3", name: "James Carter", phone: "+1 512-555-0103", state: "OH", campaignId: "cmp_bpo1", disposition: "Callback", callsCount: 3, callDurationSec: 140, assignedTo: "Agent Sarah", created_at: isoDaysAgo(1) },
    { id: "cc_4", name: "Patricia Gomez", phone: "+1 512-555-0104", state: "AZ", campaignId: "cmp_bpo2", disposition: "New", callsCount: 0, callDurationSec: 0, assignedTo: "Agent Ali", created_at: isoDaysAgo(1) },
  ];
  const bpoBuyers = [
    { id: "buy_1", name: "Apex Direct Buyers", email: "billing@apexdirect.io", token: "bpt_demo_apex_2026", ratePerCall: 45, dailyCap: 50, bufferSec: 90, status: "active" },
    { id: "buy_2", name: "Summit Lead Exchange", email: "ops@summitleads.io", token: "bpt_demo_summit_2026", ratePerCall: 62, dailyCap: 35, bufferSec: 120, status: "active" },
  ];
  const bpoDeliveries = [
    { id: "del_1", buyerId: "buy_1", campaignId: "cmp_bpo1", leadName: "Robert Miller", durationSec: 245, bufferPassed: true, billableApproved: true, payout: 45, createdAt: isoDaysAgo(0, 9) },
    { id: "del_2", buyerId: "buy_2", campaignId: "cmp_bpo2", leadName: "Linda Jenkins", durationSec: 198, bufferPassed: true, billableApproved: true, payout: 62, createdAt: isoDaysAgo(0, 10) },
    { id: "del_3", buyerId: "buy_1", campaignId: "cmp_bpo1", leadName: "Thomas Reed", durationSec: 175, bufferPassed: true, billableApproved: true, payout: 45, createdAt: isoDaysAgo(1) },
  ];
  const bpoInvoices = [
    { id: "binv_1", buyerId: "buy_1", buyerName: "Apex Direct Buyers", amount: 2250, status: "paid", createdAt: isoDaysAgo(2) },
    { id: "binv_2", buyerId: "buy_2", buyerName: "Summit Lead Exchange", amount: 1860, status: "published", createdAt: isoDaysAgo(1) },
  ];
  const bpoCosts = [
    { id: "cost_1", category: "VoIP & SIP Trunks", amount: 680, fxRateToBase: 1, date: dateDaysAgo(3) },
    { id: "cost_2", category: "AI Voice & Dialer Seats", amount: 520, fxRateToBase: 1, date: dateDaysAgo(1) },
  ];

  // 4. MANUFACTURING DATA
  const mfgProducts = [
    { id: "prod_m1", name: "CNC Aluminum Chassis", sku: "FG-CNC-100", productType: "stockable", quantity: 42, uom: "Units", min_quantity: 10, unit_price: 420, cost_price: 215, category: "Finished Goods", warehouse: "Plant A Bay 1", status: "in_stock" },
    { id: "prod_m2", name: "6061 Aluminum Billet Block", sku: "RM-ALU-6061", productType: "stockable", quantity: 180, uom: "Kg", min_quantity: 40, unit_price: 18, cost_price: 11, category: "Raw Materials", warehouse: "Raw Material Yard", status: "in_stock" },
  ];
  const mfgOrders = [
    { id: "mo_1", ref: "MO/2026/001", product: "CNC Aluminum Chassis", quantity: 25, status: "in_progress", deadline: dateDaysAgo(-4), createdAt: isoDaysAgo(2) },
    { id: "mo_2", ref: "MO/2026/002", product: "Industrial Servo Bracket", quantity: 60, status: "done", deadline: dateDaysAgo(1), createdAt: isoDaysAgo(7) },
  ];
  const mfgBoms = [
    { id: "bom_1", product: "CNC Aluminum Chassis", sku: "FG-CNC-100", components: [{ name: "6061 Aluminum Billet Block", qty: 4, uom: "Kg" }] },
  ];
  const mfgSales = [
    { id: "so_m1", name: "SO-2026-MFG1", customer_name: "Detroit Robotics Inc.", state: "paid", amount_total: 16800, date_order: isoDaysAgo(5), created_at: isoDaysAgo(5) },
  ];

  const collectionsByBranch: Record<string, Record<string, any[]>> = {
    [consultingId]: {
      team_members: consultingTeam,
      inventory: consultingProducts,
      inventory_products: consultingProducts,
      crm_leads: consultingCrm,
      sales_orders: consultingSales,
      accounting_invoices: consultingInvoices,
      purchase_orders: consultingPurchases,
      accounting_bills: consultingBills,
      tasks: consultingTasks,
      approvals: consultingApprovals,
      automations: consultingAutomations,
      hr_employees_master: consultingTeam,
    },
    [retailId]: {
      team_members: [consultingTeam[0]],
      inventory: retailProducts,
      inventory_products: retailProducts,
      sales_orders: retailSales,
      pos_orders: [retailSales[0]],
      purchase_orders: retailPurchases,
      accounting_bills: retailBills,
      accounting_invoices: [{ id: "inv_r1", number: "INV/2026/902", reference: "SO-2026-902", partner: "Oakwood Cafe Group", amount: 3420, status: "paid", date: dateDaysAgo(3), created_at: isoDaysAgo(3) }],
    },
    [callCenterId]: {
      team_members: [consultingTeam[0]],
      call_center_campaigns: ccCampaigns,
      call_center_leads: ccLeads,
      bpo_buyers: bpoBuyers,
      bpo_delivered_calls: bpoDeliveries,
      bpo_buyer_invoices: bpoInvoices,
      bpo_operating_costs: bpoCosts,
      sales_orders: [{ id: "so_b1", name: "BPO-2026-701", customer_name: "Apex Direct Buyers", state: "paid", amount_total: 2250, date_order: isoDaysAgo(2), created_at: isoDaysAgo(2) }],
    },
    [mfgId]: {
      team_members: [consultingTeam[0]],
      inventory: mfgProducts,
      inventory_products: mfgProducts,
      mrp_orders: mfgOrders,
      mrp_boms: mfgBoms,
      sales_orders: mfgSales,
      accounting_invoices: [{ id: "inv_m1", number: "INV/2026/MFG1", reference: "SO-2026-MFG1", partner: "Detroit Robotics Inc.", amount: 16800, status: "paid", date: dateDaysAgo(5), created_at: isoDaysAgo(5) }],
    },
  };

  const workspaceStateByBranch: Record<string, Record<string, any>> = {
    [consultingId]: {
      inventory_products: consultingProducts,
      crm_leads: consultingCrm,
      sales_orders: consultingSales,
      accounting_invoices: consultingInvoices,
      purchase_orders: consultingPurchases,
      accounting_bills: consultingBills,
      projects_list: consultingProjects,
      project_timesheets: consultingTimesheets,
      tasks_list: consultingTasks,
      payroll_hr_employees: consultingTeam,
      team_members: consultingTeam,
    },
    [retailId]: {
      inventory_products: retailProducts,
      pos_products: retailProducts,
      sales_orders: retailSales,
      pos_orders: [retailSales[0]],
      purchase_orders: retailPurchases,
      accounting_bills: retailBills,
    },
    [callCenterId]: {
      call_center_campaigns: ccCampaigns,
      call_center_leads: ccLeads,
      sales_orders: collectionsByBranch[callCenterId].sales_orders,
    },
    [mfgId]: {
      inventory_products: mfgProducts,
      mrp_orders: mfgOrders,
      mrp_boms: mfgBoms,
      sales_orders: mfgSales,
    },
  };

  return { branches, collectionsByBranch, workspaceStateByBranch };
}
