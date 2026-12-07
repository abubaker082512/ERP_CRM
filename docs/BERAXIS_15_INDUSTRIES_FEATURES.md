# BERAXIS OS — Industry-Wise Master List of Features Included in Subscription

> [!IMPORTANT]
> Every paid **BERAXIS Subscription** (**Standard** or **Custom Enterprise**) unlocks **all 35+ ERP, CRM, HRMS, Biometric Attendance, Payroll, POS, Industry Vertical, and Office Automation modules** inside an isolated tenant micro-cluster (`CLS-...`), plus **1-Click "Explain Your Business" AI Auto-Setup** across **15 Global Industries**. Hybrid businesses can also combine modules from multiple industries simultaneously at no extra module fee.

---

## Part 1 — Subscription Tiers at a Glance

| Tier | Pricing | Seat & Entity Scale | Included Modules & Lead Credits |
| :--- | :--- | :--- | :--- |
| **One App Free** | **\$0 / forever** | 1 Workspace | **1 Selected Major Industry App** + Core Workspace Tools (`Dashboard`, `Tasks`, `Approvals`, `Discuss`, `Calendar`, `Team`, `Settings`) |
| **Standard Plan** | **\$1.00 / user / mo** (Annual Early Bird, \$12/yr) or **\$5.00 / user / mo** (Monthly) | Scalable Per-Seat Pool (with 100% Seat Reclamation on offboarding) | **All 35+ Modules Across All 15 Industries** + **1,500 Verified B2B Lead Credits / user / mo** + Isolated Cluster DB + Export (Excel/CSV/PDF/JSON) |
| **Custom Enterprise** | **\$37.40 / mo** (Annual) or **\$46.80 / mo** (Monthly) + Custom Seat Tiers up to **Unlimited (`∞`)** | **Multi-Company (3 to Unlimited Sister Entities)** + **80 / 500 / Unlimited (`∞`) Users** | Everything in Standard + **Multi-Entity Holding Switcher**, **7-Level Server RBAC & Field Masking**, **Webhook & Dialer APIs**, **White-Label External Portals**, and **5,000+ B2B Lead Credits / mo** |

---

## Part 2 — Universal Core Platform Suite (Included in Every Industry)

Regardless of which of the 15 industries a subscriber selects, **every paid BERAXIS workspace automatically includes**:

1. **Executive Command Center & Custom BI (`/dashboard`, `/reports`)**
   - Live accounting-synced revenue, net profit, and cashflow KPIs; custom ad-hoc chart builder (Bar, Area, Line, Pie); date/time range presets; 1-click export to **Excel (`.xls`), CSV, formatted PDF, and JSON**.
2. **7-Level Org Hierarchy, Unlimited Users & RBAC Privacy (`/team`, `/approvals`, `/tasks`)**
   - `Multi-Company > Company > Office/Floor > Department > Team/Pod > Supervisor > Specialist/Agent` reporting tree; chunked `500`-row bulk CSV user import (`1` to `Unlimited ∞` seats); instant seat reclamation & `403 DEACTIVATED_ACCOUNT` cutoff on exit; server-enforced salary & commercial rate masking; 14-domain subordinate-to-superior **Approvals Inbox** and hierarchical **Task Delegation**.
3. **Full HRMS, ZKTeco Biometric Shift Attendance & Multi-Stage Payroll (`/employees`, `/attendances`, `/payroll`, `/recruitment`)**
   - Admin-approved vacancies, auto company-prefixed Employee IDs, 90-day probation (`HR → Admin`), 2-step Leave (`Manager → HR`), asset & warning logs, HR-only confidential grievances, and exit clearance.
   - ZKTeco punch timestamp sync (`15m` grace, half-day rules, **overnight shift attribution** to shift start date, HR corrections, `26th–25th` or `1st–30th` cycle lock).
   - Multi-currency Payroll (`USD`, `PKR`, `AED`, `GBP`, `EUR`, etc.), disbursed-only loan EMI recovery, separated **Employer CTC** vs. **Net Pay**, staged `HR/Finance Verify → Admin Approve (publishes slips) → Bank ACH / WPS / Unpaid Batch`.
4. **Core Accounting, Invoicing & Period Locks (`/accounting`, `/sales`, `/purchase`)**
   - Double-entry General Ledger, Chart of Accounts, Customer AR Invoices, Vendor AP Bills, Quotations, RFQs/Purchase Orders, Admin **Period Locking (`PERIOD_LOCKED`)**, and balanced **Reversal Entries (`REV/...`)**.
5. **CRM Pipeline, Global B2B Leads Pool & Public/Private Forms (`/crm`, `/crm/leads-pool`, `/forms`, `/contacts`)**
   - Kanban deal stages, win-probability forecasting, verified B2B Leads Directory, and shareable **Public Intake Forms** (`/f/...`) + **Private Workspace-Restricted Forms** auto-routing leads into CRM.
6. **Built-In Office Suite, Communications & Migration (`/documents`, `/spreadsheets`, `/slides`, `/sign`, `/meet`, `/discuss`, `/calendar`, `/knowledge`, `/migration`)**
   - Docs (Word), Sheets (Excel), Slides (PPT), Digital Contract e-Signature (`/sign`), WebRTC Video Conferencing (`/meet` with guest links), Team Chat (`/discuss`), AI Business Copilot (`/ai`), and **1-Click Migration Hub** (QuickBooks, Odoo, HubSpot, Salesforce, Zoho, Square, Toast, CSV/Excel) with **Zero Vendor Lock-In** full JSON/CSV backup.

---

## Part 3 — Industry-by-Industry Feature List (All 15 Industries)

### 1. Call Center, BPO & Outbound Sales (`call_center`)
- **Sub-Sectors**: Outbound Telemarketing & Lead Gen, Inbound Customer Support & Helpdesk, Multi-Campaign BPO, Insurance / Solar / Financial Lead Qualification.
- **Included Industry Features**:
  - **Omnichannel Floor Dialer & Agent AUX Bar (`/call-center`)**: Live AUX presence timers (`Available`, `On Call`, `ACW Wrap-Up`, `Break`, `Coaching`), Excel/CSV & Google Sheets lead sync, campaign progressive/predictive modes, call scripts & rebuttal matrix, and Floor Wallboard (`Listen / Whisper / Barge`).
  - **TCPA / DNC Compliance Shield**: Pre-dial & pre-transfer DNC suppression registry and 1-click lead sheet scrubbing.
  - **Inbound IVR & ACD Queues**: Keypress routing (`Press 1/2/3`), skill-based distribution, `80/20` SLA monitor, and live inbound screen-pop.
  - **Fronter → Closer Warm Transfers & Policy Lifecycle**: Mandatory saved qualification gate, **Atomic Longest-Idle Internal Closer Reservation** (prevents double-booking), auto-creation of `/sales` orders on Closed Won, and **In-House Policy Underwriting** (`Application → Underwriting → Approved → Active → Declined → Cancelled → Chargeback`) with masked SSN/Phone (`***-**-4892`).
  - **QA Compliance Scorecards & 48-Hour Appeals**: Auto-fail (`0%`) on missing TCPA disclosure, **48h Agent Appeal** workflow retaining **Original Evaluation Snapshot** alongside calibrated scores, and strict `QA Score ≠ Buyer Scrub ≠ Auto-Payroll Deduction` boundary.
  - **White-Label External Buyer Portal (`/buyer-portal` & `?token=bpt_...`)**: Versioned `CPL` / `CPA` / `RevShare` IO/SLA agreements, buffer-second qualification, daily/monthly caps, 30-day duplicate blocking, commercial rate masking from Floor Agents, standalone external Buyer link (`?token=bpt_...`) with zero ERP login, evidence-backed scrub disputes (Admin-approved only), **24h stream-only audio playback (no download)**, and published Buyer AR invoices.
  - **ViciDial / Ringba / AI Bot Webhook Sync & Contractual BPO BI**: Authenticated, replay-protected, idempotent call ingestion (`/api/integrations/dialer`), VoIP/Bot/Data spend ledger, and `Buffer Pass %`, `Billable Rate %`, `CPL`, `CPS`, & `Campaign ROI %` (Accrual vs. Cash view).

---

### 2. Food & Beverage — Restaurants, Cafes, Bakeries & Cloud Kitchens (`food_beverage`)
- **Sub-Sectors**: Quick Service Restaurant (QSR), Fine Dining & Bistro, Specialty Coffee Cafe, Artisan Bakery & Pastry, Cloud / Ghost Kitchen, Bar/Brewery, Event Catering.
- **Included Industry Features**:
  - **Touch Restaurant POS & Shift Register (`/pos`)**: Open/Close Cashier Shifts with opening cash float, **Safe Cash Drops**, expected vs. counted drawer reconciliation (**Z-Report**), **Split-Bill (`÷2 / ÷3 / ÷4`)**, quick **Tip % (`5% / 10% / 15%`)**, and thermal receipt printing.
  - **Interactive Floor Plan & Table Management (`/pos/tables`)**: Dine-in table status, guest covers, course holds, and takeaway token queues.
  - **Live Kitchen Display System (`/pos/kds`)**: Real-time kitchen ticket routing (`Preparing → Ready → Served`) synced directly from POS tables & counter orders.
  - **Recipe & Ingredient BOM Costing (`/pos/recipes`)**: Multi-ingredient recipes that automatically deduct raw stock (flour, coffee beans, dairy, packaging) from `/inventory` on every POS sale and calculate plate food-cost margins.

---

### 3. Retail, Supermarkets, Pharmacies & Boutiques (`retail_supermarket`)
- **Sub-Sectors**: Supermarket & Grocery Chain, Fashion & Apparel Boutique, Electronics & Appliance Store, Pharmacy & Health Store, Hardware & Building Materials, Cosmetics.
- **Included Industry Features**:
  - **High-Speed Barcode Counter POS (`/pos`, `/barcode`)**: Hardware USB/Bluetooth barcode scanner support, SKU/EAN label generator & printable sticker sheets, multi-payment checkout (Cash, Card, Mobile Wallet), and Cashier Shift / Safe-Drop / Z-Report controls.
  - **Variants, Expiry Lots & Reorder Automation (`/inventory`, `/products`)**: Size/color variant matrix, batch/expiry lot tracking (essential for grocery & pharmacy), low-stock reorder alerts, and Supplier PO → Goods Receipt (`WH-IN`) → Vendor Bill sync.
  - **Omnichannel Storefront (`/website`, `/shop`)**: Synchronized product catalog and inventory between physical retail counters and online eCommerce orders.

---

### 4. Professional Services, Software Houses, Legal & Consulting (`professional_services`)
- **Sub-Sectors**: Software & IT Engineering Agency, Law Firm & Legal Practice, CPA & Audit Firm, Design & Marketing Agency, Management & Architecture Consultancy.
- **Included Industry Features**:
  - **Shareable Client Calendar & Self-Booking Link (`/appointments`, `/appointments/book/[slug]`)**: Public client booking URL (Calendly-style) where customers pick an available slot on your calendar, auto-creating the meeting and CRM contact.
  - **Billable Timesheets → 1-Click Retainer/Hourly Invoicing (`/timesheets`, `/project`)**: Log engineering/consulting hours by project task and convert approved billable hours or SOW milestones directly into `/accounting` client invoices.
  - **Client Document Vault & Digital NDA/SOW Signing (`/documents`, `/sign`)**: Send contracts, NDAs, and statements of work for legally binding e-signature and store deliverables in organized vaults.

---

### 5. Manufacturing, Factories & CNC Fabrication (`manufacturing`)
- **Sub-Sectors**: Discrete Product Assembly, Food/Chemical Batch Processing, Textile & Garment Factory, Metal & CNC Custom Fabrication, Packaging Plants.
- **Included Industry Features**:
  - **Multi-Level Bill of Materials (`/manufacturing`)**: Component quantities, scrap percentages, and sub-assembly cost rollups (`Make-to-Stock` & `Make-to-Order`).
  - **Manufacturing Orders (MOs) & Shop-Floor Work Orders**: Work center capacity routing, real-time timer tracking, Quality Control (QC) pass/fail checkpoints, and automatic raw-material consumption + finished-goods stock increment in `/inventory` upon MO completion.

---

### 6. Healthcare, Medical/Dental Clinics, Spas & Salons (`healthcare_wellness`)
- **Sub-Sectors**: Medical & Specialist Clinic, Dental Practice, Physiotherapy & Rehab, Luxury Spa & Wellness Center, Hair & Beauty Salon.
- **Included Industry Features**:
  - **Practitioner, Chair & Room Scheduling (`/appointments`, `/planning`)**: Doctor/therapist availability calendars, chair/room allocation, walk-in waiting queue + online patient self-booking links.
  - **Clinical SOAP Notes & Session Billing**: Structured consultation/treatment records (`Subjective, Objective, Assessment, Plan`), intake consent forms (`/forms`), and 1-click front-desk POS/Invoice checkout per completed session plus pharmacy/retail product sales.

---

### 7. Hospitality, Hotels, Resorts, Venues & Travel (`hospitality_travel`)
- **Sub-Sectors**: Boutique Hotel & Luxury Resort, Serviced Apartments & Guest House, Event/Banquet/Wedding Venue, Travel Agency & Tour Operator.
- **Included Industry Features**:
  - **Front-Desk Hotel PMS & Room Matrix (`/real-estate`, `/appointments`)**: Room/villa inventory, check-in / check-out status, **Housekeeping Status Board (`Clean / Dirty / Inspecting`)**, and consolidated **Guest Stay Folios** posted directly to `/accounting`.
  - **Room Service, Restaurant POS & Banquet Billing (`/pos`, `/pos/kds`)**: Charge F&B and minibar orders to guest rooms or run banquet/event milestone contracts.
  - **Travel & Tour Package Pipeline (`/crm`, `/forms`)**: Custom itinerary quoting, traveller intake forms, and booking confirmations.

---

### 8. Gyms, Fitness Studios & Padel / Racquet Sports Clubs (`fitness_sports_club`)
- **Sub-Sectors**: Indoor/Outdoor Padel & Tennis Club, Fitness Gym & Strength Center, CrossFit/Martial Arts Dojo, Yoga & Pilates Studio, Swimming & Multi-Sport Turf Arena.
- **Included Industry Features**:
  - **Court, Turf & Bay Reservation Matrix (`/club`)**: 60/90-minute court booking slots, **Shareable Live Customer Court Booking Link**, equipment add-ons (racket/ball rentals), and peak-hour pricing.
  - **Tiered Memberships, RFID/Biometric Check-In & Pro-Shop POS**: Monthly/annual pass renewals, punch-card PT & group class rosters, turnstile attendance logging, and juice-bar / pro-shop `/pos`.

---

### 9. Real Estate, Property Management & Leasing (`real_estate`)
- **Sub-Sectors**: Residential & Commercial Property Management, Real Estate Sales Brokerage, Short-Stay Vacation Rentals, Community/HOA Facility Management.
- **Included Industry Features**:
  - **Property, Tower & Unit Portfolio Hub (`/real-estate`)**: Track occupancy, unit specs, security deposits, and landlord/owner ledgers.
  - **Automated Tenant Lease Invoicing & e-Signing (`/sign`, `/accounting`)**: Digital lease execution and recurring monthly/quarterly rent invoice generation.
  - **Tenant Maintenance Helpdesk (`/helpdesk`)**: Log and dispatch plumbing/electrical repair tickets per unit with SLA tracking.

---

### 10. Automotive Service Garages, Workshops & Dealerships (`automotive_workshop`)
- **Sub-Sectors**: Auto Repair & Diagnostics Garage, Car Detailing & Wrap Studio, Spare Parts Counter, Auto Dealership & Fleet Maintenance.
- **Included Industry Features**:
  - **Vehicle Repair Job Cards (`/automotive`)**: License plate & VIN service history lookup, bay assignment, inspection checklists, and status tracking (`Intake → Diagnostics → Awaiting Parts → Ready → Delivered`).
  - **Combined Parts + Mechanic Labor Billing**: Pull spare parts directly from `/inventory` + log mechanic labor hours to generate unified workshop invoices and counter POS receipts.

---

### 11. Construction, Civil Engineering, MEP & Fitout Contractors (`construction_contracting`)
- **Sub-Sectors**: General Builders, MEP (Mechanical, Electrical, Plumbing), Interior Fitout & Architecture, Civil Infrastructure.
- **Included Industry Features**:
  - **AIA Progress Milestone & Retention Billing (`/project`, `/accounting`)**: Bill percentage-completion draws (`25% / 50% / 100%`) with retention tracking and variation/change orders.
  - **Site Material Requisitions & Crew Timesheets (`/purchase`, `/timesheets`)**: Job-site POs delivered to site locations, subcontractor contract signing (`/sign`), and daily labor cost allocation per project.

---

### 12. Logistics, 3PL Warehousing & B2B Wholesale Distribution (`logistics_wholesale`)
- **Sub-Sectors**: B2B Wholesale Distributor, Import/Export Trading House, 3PL Fulfillment Warehouse, Freight & Courier Dispatch.
- **Included Industry Features**:
  - **Multi-Warehouse & Bin Location Routing (`/inventory`)**: Unlimited warehouse sites (`WH-IN` receipts, internal transfers, `WH-OUT` pick/pack/ship manifests) with barcode verification (`/barcode`).
  - **Carton/Pallet B2B Trade Sales (`/sales`, `/purchase`)**: Bulk volume quotations, credit-limit customer ledgers, and landed-cost vendor procurement.

---

### 13. Education, Schools, Training Institutes & Bootcamps (`education_academies`)
- **Sub-Sectors**: Private Schools & Colleges, Technical/IT Bootcamps, Language & Test-Prep Academies, Music/Art Studios.
- **Included Industry Features**:
  - **Cohort, Batch & Course Hub (`/education`)**: Program catalogs, online student admission forms (`/forms`), instructor scheduling (`/calendar`), and daily roll-call attendance.
  - **Automated Term/Monthly Tuition Invoicing & LMS Knowledge Vault (`/accounting`, `/knowledge`, `/surveys`)**: Batch-generate student fee invoices, track fee aging, share course materials, and run student feedback surveys.

---

### 14. NGOs, Non-Profits, Foundations & Humanitarian Aid (`ngos`)
- **Sub-Sectors**: Humanitarian & Disaster Relief NGOs, Charitable Foundations, International Development Agencies, Health/Education Welfare Trusts.
- **Included Industry Features**:
  - **Restricted Grant & Donor Lifecycle Hub (`/ngos`, `/accounting`)**: Track institutional grants, recurring donor pledges, and restricted vs. unrestricted fund balances so grant monies are strictly ring-fenced.
  - **Field Relief Tranches & Beneficiary Impact Tracking (`/project`, `/inventory`, `/surveys`)**: Log aid-kit inventory distributions, field tranche disbursements, beneficiary counts, and impact assessment surveys for donor compliance reports.

---

### 15. Agriculture, Farming, Livestock & Solar / Renewable EPC (`agriculture_agritech`)
- **Sub-Sectors**: Commercial Crop & Greenhouse Farms, Dairy/Poultry/Livestock Ranches, Agri-Input & Seed Suppliers, Solar & Field Engineering Installers, Cold-Chain Exporters.
- **Included Industry Features**:
  - **Crop/Livestock Batch Yield & Input BOMs (`/manufacturing`, `/inventory`)**: Track seed, feed, and fertilizer inputs against harvest yield batches (e.g., Grade-A 50kg bags) stocked directly into cold-chain/warehouse inventory with lot/barcode labels.
  - **Solar EPC & Field Installation Projects (`/project`, `/crm`, `/sales`)**: Site survey intake forms, inverter/panel BOM kits, milestone installation tracking, and post-install maintenance helpdesk tickets.
