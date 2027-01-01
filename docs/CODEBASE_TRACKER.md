# BERAXIS OS — Master Codebase Documentation & Change Tracker

> **Last Synced:** `2026-12-07` · **Latest Production Commit:** `43fde2d` (`https://www.beraxis.online`)
> **Companion Docs:**
> - [BERAXIS_15_INDUSTRIES_FEATURES.md](file:///d:/ERP_CRM/docs/BERAXIS_15_INDUSTRIES_FEATURES.md) — Complete 15-industry & subscription tier feature catalog
> - [BERAXIS_CALL_CENTER_USER_GUIDE_AND_FLOW.md](file:///d:/ERP_CRM/docs/BERAXIS_CALL_CENTER_USER_GUIDE_AND_FLOW.md) — Call Center & BPO flow, 7-level hierarchy privacy, unlimited scaling & Buyer Portal guide
> - [BERAXIS_Call_Center_User_Guide_and_Flow.pdf](file:///d:/ERP_CRM/BERAXIS_Call_Center_User_Guide_and_Flow.pdf) — Print-ready PDF manual

---

## 1. Maintenance Protocol (Keep This File Current)

Whenever any new route, API endpoint, industry feature, library helper, or schema/collection is added or modified:
1. Read `docs/CODEBASE_TRACKER.md` (and `docs/BERAXIS_15_INDUSTRIES_FEATURES.md` for feature questions) **before** running broad repository searches.
2. Update the relevant table(s) below in the same turn/commit.
3. Append a dated entry to **Section 7 (Update & Commit Log)**.

---

## 2. Core Architecture & Multi-Tenant Persistence

| Layer | Technology / File | Responsibility |
| :--- | :--- | :--- |
| **Frontend & BFF** | Next.js App Router (`app/`) + TypeScript + Tailwind CSS | UI workspaces, SSR marketing pages, and Next.js Route Handlers (`app/api/**`) |
| **Tenant Cluster DB** | [lib/tenantClusterDb.ts](file:///d:/ERP_CRM/lib/tenantClusterDb.ts) | Private Supabase Storage bucket `beraxis-tenant-clusters` (with `/tmp/beraxis_clusters` / `.beraxis_clusters` + memory fallback). `resolveSafeClusterId()` hashes legacy IDs (`CMP-001`, `default`) per user so tenants never collide. |
| **External Buyer Routing** | `routes/buyers/{token}.json` via `saveBuyerPortalRoutePointer()` / `resolveBuyerPortalRoute()` | Maps `?token=bpt_...` directly to `{ clusterId, buyerId, hostCenterName }` without exposing internal workspace IDs. |
| **RBAC & 7-Level Privacy** | [lib/rbacGuard.ts](file:///d:/ERP_CRM/lib/rbacGuard.ts) + [lib/hierarchyUtils.ts](file:///d:/ERP_CRM/lib/hierarchyUtils.ts) + [lib/teamTypes.ts](file:///d:/ERP_CRM/lib/teamTypes.ts) | `resolveViewerAccess()`, `maskSensitiveFields()`, `filterAndMaskCollection()`, `canViewRecord()`. Enforces `own` / `team` / `department` / `office` / `company` / `multi_company` scopes, strips salary/banking/grievance fields for non-HR/Admin/Finance, strips commercial Buyer payout rates for Floor Agents, and blocks `deactivated` accounts (`403 DEACTIVATED_ACCOUNT`). |
| **Workspace & Industry State** | [lib/branchContext.tsx](file:///d:/ERP_CRM/lib/branchContext.tsx) + [lib/industryTaxonomy.ts](file:///d:/ERP_CRM/lib/industryTaxonomy.ts) | Multi-company/branch switcher, `currencySymbol` formatting, Free vs. Paid module gating, automatic backfill of newly shipped Call Center/HRMS modules onto existing workspaces, and 15-industry AI auto-setup (`analyzeBusinessExplanation()`). |
| **App Shell & Theme** | [components/layout/GalaxyAppShell.tsx](file:///d:/ERP_CRM/components/layout/GalaxyAppShell.tsx) + [lib/themeContext.tsx](file:///d:/ERP_CRM/lib/themeContext.tsx) | Dark Cosmic / Frosted Light theme, collapsible icon rail (hidden on public pages, `/meet`, `/f/*`, `/appointments/book/*`, `/buyer-portal`), and [BeraxisSupportWidgets.tsx](file:///d:/ERP_CRM/components/support/BeraxisSupportWidgets.tsx). |
| **Optional Python AI/Crawler Backend** | [backend/app/main.py](file:///d:/ERP_CRM/backend/app/main.py) | FastAPI services for lead scraping/scoring, sentiment, and Antigravity voice/agent helpers (`backend/app/api/*.py`, `backend/app/services/*.py`). |

---

## 3. Next.js API Route Handlers (`app/api/`)

### 3.1 Call Center, Buyer Portal, HRMS, Attendance, Payroll & Governance
| API Route | Methods | Key Actions / Capabilities | Cluster Collections Used |
| :--- | :--- | :--- | :--- |
| [app/api/call-center/route.ts](file:///d:/ERP_CRM/app/api/call-center/route.ts) | `GET`, `POST` | Role/hierarchy-scoped leads, campaigns (commercial rates masked for agents), DNC shield (`add_dnc`, `remove_dnc`, `check_dnc`), `warm_transfer` (qualification gate + **atomic longest-idle closer reservation**), `close_transfer` (auto-creates `/sales` order), `submit_qa` (TCPA auto-fail), `appeal_qa` (48h window) & `resolve_qa_appeal` (preserves `originalEvaluationSnapshot`), `propose_qa_payroll_deduction` (routes to HR/Admin), `save_policy` / `update_policy_stage` / `request_policy_correction` (masked SSN/phone), `set_aux`, `save_queues` | `call_center_leads`, `call_center_campaigns`, `call_center_transfers`, `call_center_dnc`, `call_center_qa`, `call_center_queues`, `call_center_agents`, `call_center_policies`, `call_center_guideline_acks` |
| [app/api/call-center/sheet-sync/route.ts](file:///d:/ERP_CRM/app/api/call-center/sheet-sync/route.ts) | `POST` | Fetches Google Sheets CSV export for lead ingestion | — |
| [app/api/buyer-portal/route.ts](file:///d:/ERP_CRM/app/api/buyer-portal/route.ts) | `GET`, `POST` | **Mode A (`?token=bpt_...`)**: Standalone External Buyer Portal (`buyer_submit_feedback` non-auto-scrubbing disputes, `buyer_request_recording`). **Mode B (Internal)**: `save_buyer` (versioned IO/SLA + route pointer), `deliver_call` (daily cap, duplicate window, `bufferPassed` vs `billableApproved`), `resolve_dispute_or_recording` (Admin scrub + 24h stream-only audio), `generate_buyer_invoice`, `publish_buyer_invoice` (syncs AR), `record_buyer_payment` | `bpo_buyers`, `bpo_delivered_calls`, `bpo_buyer_invoices`, `accounting_invoices` + `routes/buyers/{token}.json` |
| [app/api/integrations/dialer/route.ts](file:///d:/ERP_CRM/app/api/integrations/dialer/route.ts) | `GET`, `POST` | `save_connector` (ViciDial/Ringba/AI Bot secrets), `log_operating_cost` (VoIP/Bot/Data/FX spend), `ingest_event` (secret auth, replay window guard, `dedupKey` idempotency, upserts `call_center_leads`) | `bpo_dialer_connectors`, `bpo_dialer_events`, `bpo_operating_costs`, `call_center_leads` |
| [app/api/hr/route.ts](file:///d:/ERP_CRM/app/api/hr/route.ts) | `GET`, `POST` | Hierarchy-filtered & salary-masked HRMS: `create_vacancy` / `approve_vacancy`, `create_employee` (`{CODE}-EMP-0001`, 90d probation, ZKTeco ID), `verify_onboarding`, `review_probation`, `update_assignment` (`effectiveHistory`), 2-step `request_leave` / `review_leave`, `log_hr_record` (HR-only confidential grievances), `submit_separation` / `approve_separation` (revokes access separately from F&F) | `hr_employees_master`, `hr_vacancies`, `hr_leaves`, `hr_lifecycle_records`, `hr_grievances`, `hr_separations` |
| [app/api/attendances/route.ts](file:///d:/ERP_CRM/app/api/attendances/route.ts) | `GET`, `POST` | Hierarchy-filtered biometric sync: `sync_punches` (timestamps only, deduped, `15m` grace, **overnight shift attribution** `00:00–07:59` -> prior start date, `extraHoursLogged`), `save_devices`, `save_shifts`, `request_correction` / `approve_correction`, `close_cycle` (`26th–25th` lock & Payroll handoff) | `attendance_logs`, `attendance_devices`, `attendance_shifts`, `attendance_corrections`, `attendance_closed_cycles` |
| [app/api/payroll/route.ts](file:///d:/ERP_CRM/app/api/payroll/route.ts) | `GET`, `POST` | Self-only published payslip isolation for agents; `request_loan` / `approve_disburse_loan` (EMI recovered only if `disbursed === true`), `add_adjustment`, `create_run` (multi-currency, deduplicated attendance handoff, separated Employer CTC, campaign cost allocation), `verify_run`, `approve_run` (publishes payslips), `pay_batch_or_partial` (syncs `accounting_bills`), `close_run` / `reopen_run` | `payroll_runs`, `payroll_payslips`, `payroll_loans`, `payroll_adjustments`, `payroll_campaign_allocations`, `accounting_bills` |
| [app/api/team/members/route.ts](file:///d:/ERP_CRM/app/api/team/members/route.ts) | `GET`, `POST`, `PATCH` | 7-level hierarchy roster filtering + masking, `limit` up to `10,000`, `500`-row chunked DB upsert, `save_offices`, single/bulk onboarding, `PATCH` effective-dated role/supervisor updates & instant `deactivated` cutoff | `team_members`, `team_offices`, `team_invitations`, `team_contractors` (+ `company_members` SQL) |
| [app/api/team/quota/route.ts](file:///d:/ERP_CRM/app/api/team/quota/route.ts) | `GET`, `POST` | `create_company`, `provision_enterprise_group`, `set_unlimited` (`999,999` / `∞` seats, `9,999` companies), `set_seats`, `add_seats` | `company_quotas` SQL + Supabase `user_metadata` |
| [app/api/team/seats/route.ts](file:///d:/ERP_CRM/app/api/team/seats/route.ts) | `POST` | Dynamic Creem seat expansion checkout URL generator | — |
| [app/api/approvals/route.ts](file:///d:/ERP_CRM/app/api/approvals/route.ts) | `GET`, `POST`, `PATCH` | 14 enterprise approval modules (`leave`, `expense`, `purchase`, `sales_discount`, `hiring`, `salary_revision`, `payroll_run`, `payroll_deduction`, `loan_advance`, `attendance_correction`, `buyer_scrub`, `recording_access`, `journal_reversal`, `separation_fnf`) with `recordVersion` & `auditHistory` | `approvals` |
| [app/api/tasks/route.ts](file:///d:/ERP_CRM/app/api/tasks/route.ts) | `GET`, `POST`, `PATCH`, `DELETE` | Hierarchical task delegation & completion tracking | `tasks` |

### 3.2 Core ERP, Auth, Workspace, Industry Ops & Billing APIs
| API Route | Purpose |
| :--- | :--- |
| [app/api/accounting/route.ts](file:///d:/ERP_CRM/app/api/accounting/route.ts) | Ledger entries, AR invoices, AP bills, `lock_period` / `unlock_period` (`PERIOD_LOCKED`), `reverse_entry` (`REV/...`) |
| [app/api/sales/route.ts](file:///d:/ERP_CRM/app/api/sales/route.ts), [app/api/purchase/route.ts](file:///d:/ERP_CRM/app/api/purchase/route.ts), [app/api/inventory/route.ts](file:///d:/ERP_CRM/app/api/inventory/route.ts), [app/api/pos/route.ts](file:///d:/ERP_CRM/app/api/pos/route.ts) | Sales orders/quotations, POs/RFQs/vendor bills, multi-warehouse stock (`WH-IN`/`WH-OUT`), POS shifts, safe drops, Z-reports, KDS & recipe BOMs |
| [app/api/industry-ops/route.ts](file:///d:/ERP_CRM/app/api/industry-ops/route.ts) | Cluster-backed backend for Automotive Job Cards, Real Estate Leases/Hotel PMS, Education, Sports Club, NGOs, Manufacturing & Agriculture |
| [app/api/crm/leads/route.ts](file:///d:/ERP_CRM/app/api/crm/leads/route.ts), [app/api/lead-bank/route.ts](file:///d:/ERP_CRM/app/api/lead-bank/route.ts), [app/api/public-forms/route.ts](file:///d:/ERP_CRM/app/api/public-forms/route.ts) | CRM pipeline deals, 45k+ B2B Leads Pool, Public & Workspace-Private intake forms |
| [app/api/public-booking/route.ts](file:///d:/ERP_CRM/app/api/public-booking/route.ts), [app/api/calendar/events/route.ts](file:///d:/ERP_CRM/app/api/calendar/events/route.ts) | Shareable client calendar booking links (`/appointments/book/[id]`) & calendar events |
| [app/api/discuss/route.ts](file:///d:/ERP_CRM/app/api/discuss/route.ts), [app/api/meet/route.ts](file:///d:/ERP_CRM/app/api/meet/route.ts), [app/api/notifications/counts/route.ts](file:///d:/ERP_CRM/app/api/notifications/counts/route.ts), [app/api/notifications/dispatch/route.ts](file:///d:/ERP_CRM/app/api/notifications/dispatch/route.ts) | Team chat channels, WebRTC Meet rooms, real-time unread badge counts & smart digest, outbound Email/WhatsApp/SMS dispatch |
| [app/api/automations/route.ts](file:///d:/ERP_CRM/app/api/automations/route.ts), [app/api/client-portal/route.ts](file:///d:/ERP_CRM/app/api/client-portal/route.ts), [app/api/audit/route.ts](file:///d:/ERP_CRM/app/api/audit/route.ts) | Cross-module workflow trigger rules (`crm_deal_won`, `inventory_low_stock`, `form_lead_received`), white-label Client Self-Service Portal (`?token=cpt_...`), role-based approval thresholds & workspace audit trail |
| [app/api/auth/login/route.ts](file:///d:/ERP_CRM/app/api/auth/login/route.ts), [signup/route.ts](file:///d:/ERP_CRM/app/api/auth/signup/route.ts), [forgot-password/route.ts](file:///d:/ERP_CRM/app/api/auth/forgot-password/route.ts), [plan/route.ts](file:///d:/ERP_CRM/app/api/auth/plan/route.ts) | Instant auto-confirmed signup, JWT login, self-service password reset, live plan & seat metadata sync |
| [app/api/workspace/cluster/route.ts](file:///d:/ERP_CRM/app/api/workspace/cluster/route.ts), [state/route.ts](file:///d:/ERP_CRM/app/api/workspace/state/route.ts) | Cluster provisioning & cloud localStorage state hydration |
| `app/api/admin/*` & `app/api/payments/*` | Super Admin user/workspace/pricing/promo management + Creem & Stripe payment webhooks |

---

## 4. Frontend App Routes (`app/`)

| Domain | Routes (`page.tsx`) | Key Notes |
| :--- | :--- | :--- |
| **Core Cockpits** | `/apps`, `/dashboard`, `/team`, `/approvals`, `/tasks`, `/automations`, `/ess`, `/client-portal`, `/reports`, `/settings`, `/billing`, `/super-admin`, `/ai`, `/ai-auto-setup`, `/migration` | `/apps` is the AI-powered industry launcher; `/automations` manages Trigger→Action rules; `/ess` is Employee Self-Service; `/client-portal` is standalone Client Invoice/Milestone portal; `/reports` includes **Multi-Center BPO Contractual KPIs (`CPL`/`CPS`/`ROI`)** |
| **Call Center & Buyer Portal** | `/call-center`, `/buyer-portal` | `/call-center` has Lead Sheet, Warm Transfers, Policies & Underwriting, Inbound ACD, DNC Shield, QA Scorecards (48h appeals), ViciDial/Ringba Sync, Wallboard, Campaigns, Callbacks, Leaderboard, Access. `/buyer-portal` is dual-mode (Internal Hub vs. `?token=bpt_...` standalone white-label Buyer view). |
| **HRMS, Attendance & Payroll** | `/employees` (+ `/contracts`, `/departments`, `/[id]`), `/hr` (redirects to `/employees`), `/attendances` (+ `/kiosk`), `/payroll` (+ `/payslips`, `/runs`, `/structures`), `/recruitment` (+ `/apply`) | Rebuilt into cluster-backed 5-tab HRMS cockpit (`/employees`), ZKTeco overnight shift cockpit (`/attendances`), and staged Payroll engine (`/payroll`). |
| **Commerce, Supply Chain & Finance** | `/accounting` (+ `/customers`, `/vendors`, `/journal`, `/reporting`), `/sales` (+ `/orders`, `/quotations/new`, `/customers`), `/purchase` (+ `/orders`, `/rfqs/new`, `/vendors`), `/inventory` (+ `/operations`, `/warehouses`), `/products`, `/barcode`, `/pos` (+ `/kds`, `/tables`, `/recipes`, `/orders`, `/products`, `/reporting`), `/shop`, `/website` | POS supports Cash Shifts, Safe Drops, Z-Reports, Tip %, Split-Bill, KDS, and Recipe BOM stock deduction. |
| **CRM, Forms & Comms** | `/crm` (+ `/leads-pool`, `/lead-bank`, `/activities`), `/contacts`, `/forms`, `/f/[id]`, `/helpdesk` (+ `/sla`, `/teams`), `/discuss`, `/meet` (+ `/[id]`), `/calendar`, `/appointments` (+ `/book/[id]`), `/surveys` | Public vs. Private forms, shareable client booking calendar, WebRTC Meet rooms. |
| **Industry Verticals** | `/manufacturing` (+ `/bom`, `/work-orders`), `/project` (+ `/tasks`, `/timesheets`), `/timesheets`, `/planning`, `/automotive`, `/real-estate`, `/education`, `/club`, `/ngos` | Dedicated hubs for all 15 industries. |
| **Office Suite** | `/documents`, `/spreadsheets`, `/sheets`, `/slides`, `/sign`, `/knowledge`, `/todo` | Client-side Docs/Sheets/Slides (`lib/office/*`), e-Sign, Knowledge Base. |
| **Public Marketing & Auth** | `/`, `/pricing`, `/features`, `/problems`, `/problems/[slug]`, `/retail-erp`, `/industries`, `/industries/[slug]`, `/compare`, `/compare/[slug]`, `/blog`, `/about`, `/contact`, `/login`, `/signup`, `/forgot-password`, `/checkout`, `/privacy`, `/terms`, `/refund-policy`, `/sla`, `/security` | SSR-safe marketing, Razorpay-style problem directory, competitor comparisons (incl. GoHighLevel & Dynamics 365) & onboarding flows. |

---

## 5. Key Shared Libraries (`lib/`)

| File | Purpose |
| :--- | :--- |
| [lib/tenantClusterDb.ts](file:///d:/ERP_CRM/lib/tenantClusterDb.ts) | Isolated cluster vault (`readClusterCollection`, `writeClusterCollection`, `verifyClusterAccess`, `resolveBuyerPortalRoute`) |
| [lib/rbacGuard.ts](file:///d:/ERP_CRM/lib/rbacGuard.ts) | Server-side role resolution, 7-level collection filtering, salary/banking & commercial rate masking |
| [lib/hierarchyUtils.ts](file:///d:/ERP_CRM/lib/hierarchyUtils.ts) | `buildOrgTree`, `canViewRecord`, `getDefaultDataScopeForRole`, `parseBulkUsersCsv` |
| [lib/teamTypes.ts](file:///d:/ERP_CRM/lib/teamTypes.ts) & [lib/teamStorage.ts](file:///d:/ERP_CRM/lib/teamStorage.ts) | `TeamMember`, `OfficeSite`, `DataScope`, `MultiCompanyQuota`, `DEFAULT_ROLE_PERMISSIONS` |
| [lib/industryTaxonomy.ts](file:///d:/ERP_CRM/lib/industryTaxonomy.ts) | Source of truth for all 15 industries, sub-sectors, default modules, and `analyzeBusinessExplanation()` |
| [lib/problemsData.ts](file:///d:/ERP_CRM/lib/problemsData.ts) | 24 operational user-problem breakdowns (`All Problems` directory, pain scores, legacy flaws, BERAXIS solutions & FAQs) |
| [lib/branchContext.tsx](file:///d:/ERP_CRM/lib/branchContext.tsx) | React context for active company/branch, entity-scoped localStorage keys, currency symbols, plan tiers |
| [lib/pricingConfig.ts](file:///d:/ERP_CRM/lib/pricingConfig.ts) & [lib/creemConfig.ts](file:///d:/ERP_CRM/lib/creemConfig.ts) | Plan pricing & Creem checkout configuration |
| [lib/exportUtils.ts](file:///d:/ERP_CRM/lib/exportUtils.ts) & [lib/barcodeUtils.ts](file:///d:/ERP_CRM/lib/barcodeUtils.ts) | Excel/CSV/PDF report exporters and barcode utilities |

---

## 6. Verification Scripts (Scratch Archive)

Live production E2E verification scripts (run against `https://www.beraxis.online`):
- `verify_master_all_companies_e2e.mjs` — 18-company archetype suite (`23/23` pass)
- `verify_beraxis_multi_call_center_os_e2e.mjs` — Multi-call-center CRM/HRMS/ZKTeco/Payroll/Buyer Portal/Dialer/Accounting (`20/20` pass)
- `verify_unlimited_scale_and_hierarchy_privacy_e2e.mjs` — `1,205` users, `999,999` (`∞`) seats, and 7-level privacy isolation (`8/8` pass)

---

## 7. Update & Commit Log

| Date | Commit | Summary of Changes |
| :--- | :--- | :--- |
| **2027-01-01** | *(Pre-Launch Security & Hardening)* | Added `lib/apiAuth.ts` (Supabase JWT verification + `requireSuperAdmin`), `lib/rateLimit.ts` (sliding-window rate limiting on `/api/auth/login`, `/signup`, `/forgot-password`), `GET /api/health` readiness probe, strict webhook signature + event-ID idempotency on Stripe & Creem webhooks, `AbortSignal.timeout` on `fetchAPI` & `tenantClusterDb.ts` (+ 30s cache TTL), bounded pagination on `/api/sales` & `/api/crm/leads`, and `typescript.ignoreBuildErrors: false` in `next.config.ts`. |
| **2026-12-28** | `453f63f` / `67d2980` | Added `IndustryDashboardPanel.tsx` on `/dashboard` with pre-built operational KPIs & persistent `Industry Settings` modal for all 15 industries (`industry_settings` collection in `/api/industry-ops`); upgraded `/club` with **Total Courts**, **Free Courts**, **Current Bookings**, **Walk-Ins Today**, `Pickleball`/`Futsal` court types, `+ Walk-In` quick button, and **Facility & Court Settings**; fixed `BeraxisCosmicCanvas.tsx` `z-index: -1`. |
| **2026-12-18** | `b49b1be` / `c12e6bd` | Added 4-company Multi-Industry Demo Seeder (`lib/demoSeeder.ts`, `POST /api/admin/seed-demo`) covering **Apex Strategy Partners** (Consulting), **MetroFresh Retail & POS** (Retail/POS), **NovaVoice BPO & Call Center** (Call Center/Buyer Portal), and **PrecisionForge Manufacturing** (MRP), plus 1-click **Seed / Reset Demo Data** & **Open Demo Workspace** buttons in `/super-admin`. |
| **2026-12-15** | `202578d` | Made Phone Number required across `/signup`, `/apps` Workspace Setup Wizard, and `/team` Invite modal; added `POST /api/auth/profile` to update `user_metadata.phone`; returned `phone` on `/api/auth/login` & `/api/auth/plan`; added mandatory blocking `PhonePromptModal` in `GalaxyAppShell.tsx` for existing users missing a phone number. |
| **2026-12-15** | *(GHL, Search Console & Problems Hub SEO)* | Added **GoHighLevel (`GHL`) SEO** (`gohighlevel-alternative`, 16 aliases, GHL blog post, `/migration?from=gohighlevel` preset, Footer & CRM/Pricing/Root metadata), **Microsoft Dynamics 365 / No-Code CRM replacement** (`microsoft-dynamics-alternative`, Salesforce Service/Health/Commerce/Education Cloud expansions), dedicated **`/retail-erp`** (`cheap retail erp software` Search Console route), sharper CTR metadata for `/industries/padel-clubs`, `/industries/hospitality-hotels`, and `/affordable-cloud-erp`, and the **Razorpay-style `/problems` + `/problems/[slug]` "All Problems We Solve" directory** (`lib/problemsData.ts`), synced across root and `frontend/` + `app/sitemap.ts`. |
| **2026-12-10** | *(RBAC & Reports Polish)* | Switched `app/login/page.tsx` to call `/api/auth/login` first so `allowed_modules`, `company_id`, and `role` hydrate immediately; updated `lib/branchContext.tsx` to auto-hydrate invited members into their assigned company/modules without the owner onboarding wizard; fixed `app/reports/page.tsx` SO/INV & PO/Bill de-duplication and `poNumber`/`vendorName`/`totalAmount` table rendering. |
| **2026-12-10** | *(Consulting, RBAC & Reports)* | Wired real Supabase Auth login creation + per-app `allowed_modules` enforcement across `/team`, `/api/team/members`, `/api/auth/login`, `/apps`, and `GalaxyAppShell.tsx`; added `Service` product type & `Hours` UoM in `/inventory`, catalog picker in `/sales` & `/sales/products`, persistent `/project/timesheets`, `/portal` → `/client-portal` redirect; upgraded `/reports` with live cluster API hydration, de-duplicated Revenue/Purchases, Net Margin % & Net Analysis charts across all tabs, zero-data chart guards, and Specific Field/Column Export Picker. |
| **2026-12-09** | *(UI Skeletons)* | Added theme-aware UI skeleton library (`components/shared/Skeletons.tsx`), global Next.js route boundary (`app/loading.tsx`), and skeleton loading states across `/calendar`, `/discuss`, `/dashboard`, `/sales`, `/purchase`, `/tasks`, `/automations`, `/client-portal`, `/payroll/runs`, `/payroll/payslips`, `/attendances/kiosk`, and `/crm`. |
| **2026-12-08** | *(Task 1 & 2)* | Completed Task 1 P2 polish (`/helpdesk/sla`, `/education`, `/automotive`, `/approvals`, `/billing`, `/settings`) and shipped Task 2: Workflow Automations (`/automations`, `/api/automations`), Outbound Email/WhatsApp/SMS Dispatch (`/api/notifications/dispatch`), Client Self-Service Portal (`/client-portal`), Employee Self-Service (`/ess`), Role-Based Approval Thresholds & Audit Trail (`/api/audit`, `/approvals`), and Low-Stock/Overdue-Invoice Digest. |
| **2026-12-08** | `4b710d0` | Fixed React #300 on `/calendar` → `/discuss` SPA transition by moving `isFullScreenOps` early return after all hooks in `BeraxisSupportWidgets.tsx` and removing null-return layout gates. |
| **2026-12-07** | `f9ea6f2` | Added `docs/BERAXIS_15_INDUSTRIES_FEATURES.md`, `docs/BERAXIS_CALL_CENTER_USER_GUIDE_AND_FLOW.md`, `docs/CODEBASE_TRACKER.md`, and `.agents/rules/codebase_tracker.md` for instant codebase lookup & live change tracking. |
| **2026-12-03** | `43fde2d` | Rendered External Buyer Portal (`?token=bpt_...`) full-bleed white-label without ERP shell/widgets; preserved contracted salary on fresh payroll runs when prior closed cycle has no punches for newly hired staff. |
| **2026-12-02** | `00f6f60` | Fixed React hook ordering in `BranchSetupWizardModal.tsx` and added Buyer Portal module to wizard catalog. |
| **2026-12-02** | `2ccd562` | Added `Unlimited (∞)` seat tier, `10,000`-row pagination, `500`-row chunked bulk CSV onboarding, and server-side 7-level hierarchy filtering across Team, Call Center, Buyer Portal, and Attendance APIs. |
| **2026-12-02** | `8fb9efd` / `7afc85e` | Exposed Buyer Portal & HRMS tiles in Call Center `/apps` launcher and auto-backfilled newly shipped modules onto already-created Call Center workspaces. |
| **2026-12-02** | `eff83d2` | Shipped full Multi-Call-Center CRM, HRMS (`/api/hr`), ZKTeco Overnight Shift Attendance (`/api/attendances`), Multi-Stage Payroll (`/api/payroll`), White-Label External Buyer Portal (`/api/buyer-portal`), ViciDial/Ringba Webhooks (`/api/integrations/dialer`), 14-module Approvals, Accounting Period Locks, and Contractual BPO KPIs (`/reports`). |
| **2026-11-28** | `3b90730` | Live audit remediation: `<3s` auto-login signup, `/forgot-password`, POS split-bill & tip %, shareable booking calendars, Light/Dark toggles, live `/dashboard` ledger sync. |
