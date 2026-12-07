# Beraxis OS — Call Center & BPO Master User Guide, Hierarchy Privacy & Buyer Portal Flow

> [!IMPORTANT]
> Every workflow, privacy guard, unlimited user seat tier (`∞`), and external Buyer Portal screen in this guide is **live in production** at https://www.beraxis.online (`commits eff83d2..43fde2d`) and verified end-to-end across **28/28 automated Call Center & 1,205-User Scale/Privacy E2E checks** plus **live interactive browser testing**.

---

## 1. End-to-End Call Center Master Operational Flow

Beraxis OS unifies **BPO Floor Operations**, **External Buyer IO/SLAs**, **In-House Policy Underwriting**, **HRMS & ZKTeco Shift Attendance**, **Multi-Stage Payroll**, and **Campaign Accounting** inside one isolated cluster per Call Center entity:

```mermaid
flowchart TD
    A["1. Provision Call Center Entity (/apps & /team)"] --> B["2. Configure Offices, Floors & Unlimited Staff Hierarchy"]
    B --> C["3. Onboard Staff in HRMS (/employees: Auto ID + 90d Probation)"]
    C --> D["4. ZKTeco Biometric & Overnight Shift Sync (/attendances)"]
    D --> E["5. Close 26th-25th Cycle -> Multi-Stage Payroll (/payroll)"]

    B --> F["6. Launch Campaigns, DNC Shield & ViciDial/Ringba Sync (/call-center)"]
    F --> G["7. Fronter Qualifies Lead (Mandatory Qualification Gate)"]
    G --> H{"Monetization Path"}
    H -->|"Live Buyer Transfer"| I["8A. Deliver Call to Eligible Buyer (/buyer-portal)"]
    H -->|"In-House Senior Closer"| J["8B. Atomic Longest-Idle Closer -> Policy Lifecycle"]

    I --> K["9. External Buyer Accesses Private ?token=bpt_... Portal"]
    K --> L["10. Buyer Reviews Calls / Submits Evidence Dispute / Requests 24h Audio"]
    L --> M["11. Host Center Admin Approves Scrubs & Publishes CPL/CPA Invoice"]

    F --> N["12. QA Audits Call -> 48h Agent Appeal -> Calibration Snapshot"]
    E --> O["13. Contractual BPO BI (/reports: Buffer %, Billable %, CPL, CPS, ROI)"]
    M --> O
    J --> O
```

---

## 2. The 7-Level Hierarchy & Strict Content Privacy Matrix

Beraxis OS enforces **server-side row filtering and field-level masking** ([rbacGuard.ts](file:///d:/ERP_CRM/lib/rbacGuard.ts) and [hierarchyUtils.ts](file:///d:/ERP_CRM/lib/hierarchyUtils.ts)) at the API layer — not merely hidden buttons in the UI — so sensitive data never leaves the server for unauthorized roles.

### 2.1 Visual 7-Level Call Center Hierarchy

```mermaid
flowchart TD
    L1["Level 1: Enterprise Group Owner (multi_company scope — e.g. Sister Call Centers)"] --> L2["Level 2: Call Center CEO / Admin (company scope — Single Center Full Governance)"]
    L2 --> L3["Level 3: Site / Floor Director (office scope — e.g. Lahore Floor 2 vs Karachi Floor 1)"]
    L3 --> L4["Level 4: Department Head (department scope — Outbound FE / Inbound Medicare / Closers)"]
    L4 --> L5["Level 5: Team Lead / Floor Supervisor (team scope — Pod A / Night Desk)"]
    L5 --> L6["Level 6: Senior Closer / Specialist (own scope + Closer Queue)"]
    L6 --> L7["Level 7: Outbound Fronter / Floor Agent (own scope — Strictly Own Records)"]
```

### 2.2 Role-by-Role Content Privacy & Data Masking Rules

| Hierarchy Level / Role | Default Scope | Leads, Transfers & Policies | Salaries, Payslips & Bank Details | Buyer Payout Rates (`CPL`/`CPA`) & Invoices | Attendance & QA Scorecards |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Group Owner / Super Admin** | `multi_company` | Full access across owned sister call centers (zero bleed to external tenants) | Full access | Full access + scrub & invoice sign-off | Full access |
| **Company Admin / Center Director** | `company` | All campaigns, leads, transfers & policies in that Call Center | Full access + final Payroll & Vacancy approval | Full access + approves Buyer scrubs & 24h audio | Full access |
| **HR Manager / HR Executive** | `company` (HR) | Operational directory only | Views/manages Employee salaries, probation, leaves & **HR-only confidential grievances** | **Masked** (`_commercialRatesMasked: true`) unless granted Finance role | Views all center attendance & leave cycles |
| **Finance / Accountant** | `company` (Finance) | Summary & billing reconciliation | Verifies Payroll runs, loans & bank batches (no HR confidential grievances) | Views Buyer rates, aging & AR invoices (period locks require Admin) | Views locked `26th–25th` payroll handoff cycles |
| **Office / Floor Director** | `office` | **Only** leads, transfers & policies in their assigned `officeName` (e.g. `Lahore Floor 2`) | **Masked** (`_salaryMasked: true` — cannot see subordinate `monthlyBasic` or salary history) | **Masked** by default | **Only** punches & QA in their assigned office/floor |
| **Department Manager** | `department` | **Only** records in their `department` (e.g. `Outbound FE`) | **Masked** (`_salaryMasked: true`) | **Masked** | **Only** their department's punches & QA |
| **Team Lead / Pod Supervisor** | `team` | **Only** agents in their `teamName` pod & direct/indirect `reportsToId` chain | **Masked** (`_salaryMasked: true`) | **Masked** | **Only** their pod's punches & QA scorecards |
| **Floor Agent / Fronter / Closer** | `own` | **Only** leads/transfers/policies assigned to them; SSN & phone masked (`***-**-4892`) | Sees **only their own published payslip**; `0` coworker profiles/salaries | **Strictly Masked** (sees operational buffer/DID rules only, never payout \$) | Sees **only their own** punches & own QA scorecards |
| **External Buyer (`?token=`)** | `external_buyer` | **Zero** internal CRM access; sees **only calls delivered to their Buyer ID** | **Zero** access | Sees **only their own IO/SLA terms & published invoices** | **Stream-only 24h audio** (when Admin-approved; download disabled) |

> [!WARNING]
> **Three-Way Governance Boundary & Instant Offboarding**:
> 1. **QA Score ≠ Buyer Scrub ≠ Payroll Deduction**: A low QA score or a Buyer scrub dispute **never** auto-deducts from an agent's salary. Any proposed compliance deduction routes to `/approvals` (`payroll_deduction`) requiring HR review + Admin sign-off.
> 2. **Instant Revocation with Audit Preservation**: Marking any user `deactivated` in `/team` or approving Exit Separation in `/employees` immediately blocks all API access (`403 DEACTIVATED_ACCOUNT`) and reclaims their paid seat while preserving 100% of their historical calls, QA evaluations, attendance, and payroll audit logs.

---

## 3. Scaling to Unlimited Users (`1 → 1,000 → 10,000 → ∞`)

Beraxis OS is engineered so Call Centers can grow from a 10-seat pod to **unlimited seats across multiple offices and sister companies** without reconfiguration:

1. **Unlimited Seat Pool (`∞`)**:
   - In `/super-admin` (`Upgrade / Change Plan` modal → `Unlimited (∞) Seats`) or via `POST /api/team/quota` (`action: "set_unlimited"`), an enterprise Call Center group receives `Unlimited (∞)` seats and up to `9,999` sister entities.
   - Whenever an agent leaves and is offboarded in `/team`, **Seat Reclamation** returns their license to the pool immediately at zero extra cost.
2. **Chunked Bulk CSV Onboarding (`500` Users per Batch)**:
   - Open `/team` → click **Bulk Import** → paste or upload CSV rows in the format:
     `Name,Email,Role,Department,ReportsToEmail,Office,Team,BiometricId,Shift`
   - Both the frontend uploader ([app/team/page.tsx](file:///d:/ERP_CRM/app/team/page.tsx)) and database sync ([app/api/team/members/route.ts](file:///d:/ERP_CRM/app/api/team/members/route.ts)) automatically split large rosters (`1,000–10,000+` staff) into parallel `500`-row batches and link every agent's `reportsToId` supervisor tree automatically.
3. **High-Scale Paginated APIs (`Zero 200-User Cap`)**:
   - Server pagination supports `page` & `limit` up to `10,000` records for executive org-tree rendering while scoping Floor Agents (`own`) to only themselves + their direct supervisor (`2` records instead of downloading `5,000` coworkers).

---

## 4. Step-by-Step Module Guide (Verified Live with Screenshots)

### Step 1 — Creating or Switching Call Center Entities (`/apps`)
1. Sign in at `https://www.beraxis.online/login` and click **+ Add Company** in the top bar (or use the Company Switcher pill to toggle between sister centers such as *Caliber Technologies* and *Premium Digital Media*).
2. Choose **Call Center, BPO & Outbound Sales** — Beraxis OS automatically provisions an isolated tenant cluster (`CLS-...`) and enables **Call Center**, **Buyer Portal**, **Employees (HRMS)**, **Attendances**, **Payroll**, **Accounting**, **Team**, **Approvals**, **Public Forms**, and **Reports**.

![Call Center Workspace Launchpad on /apps with All BPO, Buyer Portal & HRMS Tiles Active](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/guide_01_call_center_apps_launcher.png)

---

### Step 2 — Configuring Offices, Floors, Pods & Org Hierarchy (`/team`)
1. Open **Team** (`/team`) → click **Offices, Floors & Teams** to register physical floors/sites (e.g., `Lahore Floor 2 — US Night Ops`, code `LHR-F2`, timezone `Asia/Karachi`).
2. Invite individual leaders or click **Bulk Import** to onboard entire pods with `ReportsToEmail`, `Office`, `Team`, `BiometricId`, and `Shift`.
3. Switch to **Interactive Org Hierarchy Chart** to inspect the live reporting tree and verify each user's privacy badge (`SCOPE: COMPANY`, `SCOPE: TEAM`, `SCOPE: OWN`).

![Interactive Multi-Level Reporting Tree & Privacy Scope Pills on /team](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/guide_02_org_hierarchy_and_scopes.png)

---

### Step 3 — HRMS Onboarding, Auto Employee IDs & 90-Day Probation (`/employees`)
1. Open **Employees** (`/employees`) to manage the 5-stage workforce lifecycle:
   - **Vacancies & Onboarding**: HR raises a hiring requisition → Admin approves before headcount opens.
   - **Directory & Probation**: Click **+ Onboard Employee** to assign Office, Department, Pod/Team, Shift (`Night Shift 20:00-05:00`), ZKTeco ID (`ZK-4010`), and Monthly Basic Pay. Beraxis auto-mints a company-prefixed ID (e.g., `CAL16-EMP-0001`) and starts a configurable **90-day probation** (`HR Recommend → Admin Confirm`).
   - **2-Step Leaves**: Agent submits leave → Reporting Manager recommends → HR finalizes.
   - **Appraisals, Assets & Grievances**: Track headsets/laptops, warnings, and **HR-only confidential grievances** (invisible to line managers).
   - **Exit & Separation**: Revokes live system access immediately while tracking Full & Final (`F&F`) clearance separately.

![HRMS Cockpit Showing Auto-Prefixed Employee ID, ZKTeco Mapping & 90-Day Probation Queue on /employees](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/guide_03_hrms_employee_probation.png)

---

### Step 4 — ZKTeco Biometric Sync, Overnight Shifts & `26th–25th` Cycle Lock (`/attendances`)
1. Open **Attendances** (`/attendances`) and click **Sync ZKTeco Punches** (or upload device CSV logs via **Manual / CSV Fallback**). Only punch timestamps and `biometricId` mappings are stored — never raw fingerprint templates.
2. **Overnight Shift Engine**: For US/UK night shifts (`20:00–05:00`), punches occurring after midnight (`00:00–07:59`) are automatically attributed to the **shift start date** so a single night shift is never split across two calendar days.
3. **15-Minute Grace & Extra Hours**: Applies configurable `15m` grace windows and logs extra hours (`+0.08h extra (no auto-OT)`) without triggering unauthorized overtime pay.
4. **Payroll Cycle Handoff**: Open **26th–25th Cycle Lock & Payroll Handoff** and click **Close Cycle & Push to Payroll** to freeze deduplicated payable days for Payroll.

![Biometric & Overnight Shift Attendance Register with Attributed Shift Dates & Locked Cycle on /attendances](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/guide_04_zkteco_shift_attendance.png)

---

### Step 5 — Multi-Stage Payroll, Disbursed Loans & Employer CTC (`/payroll`)
1. Open **Payroll** (`/payroll`) and click **+ Run Payroll** to generate a monthly or `26th–25th` cycle batch in `PKR`, `USD`, `AED`, or `GBP`.
2. **Built-In Financial Safeguards**:
   - **Zero Duplicate Deductions**: Uses closed attendance `payableDays` prorating once — never deducting LWP twice.
   - **Disbursed-Only Loan Recovery**: Employee loan/advance EMIs are deducted **only** after Finance marks the loan `disbursed`.
   - **Separated Employer CTC**: Employer statutory contributions are tracked under `Employer CTC` without reducing employee `Net Pay`, and labor cost is allocated across assigned Call Center campaigns.
3. **Staged Sign-Off**: Click `1. HR/Finance Verify` → `2. Admin Approve & Publish Slips` (publishes individual payslips to each employee's self-service view) → `Pay Unpaid Batch` / `Bank ACH / WPS` export.

![Multi-Stage Payroll Batch After HR/Finance Verification Ready for Admin Approval on /payroll](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/guide_05_multistage_payroll.png)

---

### Step 6 — Call Center Floor, Warm Transfers, Policies & 48h QA Appeals (`/call-center`)
1. **Lead Sheet, AUX Bar & Pre-Dial DNC Shield**: Agents set live AUX status (`Available`, `On Call`, `ACW Wrap-Up`, `Break`, `Coaching`). Any number on the **DNC Shield** is blocked automatically before outbound dialing or transfer.
2. **Warm Transfers (`Fronter → Closer`)**: Enforces saved qualification notes before transfer and supports **Atomic Longest-Idle Closer Reservation** so two fronters never double-book the same available closer.
3. **Policies & Underwriting**: Track in-house insurance/BPO deals across `Application → Underwriting → Approved → Active → Declined → Cancelled → Chargeback` with automatic SSN (`***-**-4892`) and phone (`***-***-2201`) masking.
4. **QA Scorecards & 48-Hour Appeals**: Unchecking TCPA disclosure triggers an automatic `0% Compliance Auto-Fail`. Agents have **48 hours** to file an appeal; when an independent reviewer calibrates the score, Beraxis permanently preserves the **Original Evaluation Snapshot** alongside the revised score.
5. **ViciDial / Ringba Sync**: Configure per-center webhook secrets under **ViciDial / Ringba Sync** to ingest replay-protected, deduplicated call events and log VoIP/AI Bot/Data spend.

![Call Center QA Scorecards Showing 48h Appeal Calibration, Preserved Original Snapshot & 3-Way Governance Boundary on /call-center](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/guide_06_call_center_qa_and_policies.png)

---

## 5. External Buyer Portal Guide — How Buyers Access & Use It

Beraxis OS provides a **dual-mode Buyer architecture** so your internal BPO directors manage commercial contracts privately while external Buyers get a **100% white-labeled, zero-login-friction portal** scoped strictly to their own calls and invoices.

```mermaid
sequenceDiagram
    participant Admin as "Call Center Admin (/buyer-portal)"
    participant Floor as "Fronter / Dialer"
    participant Portal as "External Buyer (?token=bpt_...)"
    participant Ledger as "Accounting AR & Reports"

    Admin->>Admin: "1. Onboard Buyer & IO/SLA (CPL/CPA, $60, 90s Buffer, Daily Cap)"
    Admin-->>Portal: "2. Share Minted White-Label Link (/buyer-portal?token=bpt_...)"
    Floor->>Admin: "3. Deliver Qualified Call (Enforces Cap + 30d Duplicate Check)"
    Portal->>Portal: "4. View Delivered Calls (Masked Caller Phone, Buffer & Billable Status)"
    Portal->>Admin: "5. Optional: Submit Evidence Dispute or Request Audio"
    Admin->>Portal: "6. Admin Approves/Rejects Scrub & Grants 24h Stream-Only Audio"
    Admin->>Ledger: "7. Generate Draft Invoice -> Admin Publish (Excludes Scrubs)"
    Ledger-->>Portal: "8. Published Invoice Appears in Buyer Portal Aging"
```

### 5.1 Step A — Internal Setup (For Call Center Admin / BPO Director)
1. Open **Buyer Portal** (`/buyer-portal` from `/apps` or the **Buyer Portal & IO/SLAs** button inside `/call-center`).
2. Enter **Buyer Organization**, select Billing Model (`CPL`, `CPA`, or `RevShare`), set **Payout (\$)** and **Buffer Seconds** (e.g., `\$60` / `90s`), and click **+ Onboard Buyer & Mint Portal**.
3. Copy the Buyer's private link from the **Open Buyer Portal** button (format: `https://www.beraxis.online/buyer-portal?token=bpt_...`) and send it to your external Buyer partner.

![Internal Call Center Buyer & Versioned IO/SLA Management Hub on /buyer-portal](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/guide_07_internal_buyer_hub.png)

### 5.2 Step B — External Buyer Access & Daily Workflow (What the Buyer Sees)
1. **Direct Token Access (No Internal ERP Login)**: The Buyer opens their unique `?token=bpt_...` URL in any browser.
2. **100% White-Label Isolation**:
   - Displays **your Call Center's name** (`CALIBER TEST BPO · VERIFIED BUYER PORTAL`) and the Buyer's active agreement (`IO-v1.0 · CPL · Buffer: 90s · DID · Daily Cap`).
   - Renders **zero** internal Beraxis ERP navigation, **zero** employee/HR records, and **zero** visibility into any other Buyer's calls.
   - Floor Agents inside your Call Center also have Buyer payout rates masked (`_commercialRatesMasked: true`) so commercial pricing stays confidential between Management and the Buyer.
3. **Reviewing Calls, Submitting Scrub Disputes & Listening to Audio**:
   - Buyers see every call delivered to their DID with masked caller digits (`***-***-6159`), connected duration (`125s connected`), buffer pass status, and billable status (`Billable ($60)`).
   - **Submit Dispute**: Within the agreement dispute window (e.g., `72h`), the Buyer can click **Submit Dispute** with mandatory timestamp/reason evidence. **Disputes never auto-scrub** — they enter `disputed_pending` until your Call Center Admin verifies and approves the scrub.
   - **Request Audio (24h Stream-Only, No Download)**: The Buyer clicks **Request Audio** → once QA/Admin clicks **Grant 24h Stream**, an inline stream-only player (`controlsList="nodownload"`) activates for exactly **24 hours** and then expires automatically.
4. **Published Invoices & Aging**: Once your Admin clicks **Draft Invoice** → **Admin Approve & Publish**, the Buyer sees their exact net invoice (automatically excluding Admin-approved scrubs without double-counting) under **Published Buyer Invoices & Aging**.

![Standalone White-Label External Buyer Portal (?token=bpt_...) Showing Isolated Calls, Dispute/Audio Controls & Published Invoice](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/guide_08_external_buyer_portal.png)

---

## 6. Governance Approvals, Accounting Locks & Contractual BPO Analytics (`/reports`)

> [!TIP]
> Switch between **Accrual View** (invoiced Buyer + active Policy revenue) and **Cash Collected View** (paid Buyer remittances) anytime inside `/reports` → **Industry & AHT** to compare operational campaign ROI against actual bank cashflow.

1. **14-Module Versioned Approvals (`/approvals`)**: Centralizes subordinate-to-superior sign-offs across `hiring`, `salary_revision`, `payroll_run`, `payroll_deduction`, `loan_advance`, `leave`, `attendance_correction`, `buyer_scrub`, `recording_access`, `journal_reversal`, `separation_fnf`, `expense`, `purchase`, and `sales_discount`.
2. **Accounting Period Locks (`/accounting`)**: Admins can lock closed months (`PERIOD_LOCKED`); any post-close adjustment requires a balanced **Reversal Entry** (`REV/...`) in an open period.
3. **Contractual BPO Profitability Matrix (`/reports` → `Industry & AHT`)**:
   - **Buffer Pass %** = Buffer-Passed Calls / Connected Calls (`N/A` when `0`)
   - **Billable Rate %** = Approved Non-Scrubbed Billable Calls / Delivered Calls (`N/A` when `0`)
   - **Cost Per Lead (`CPL`)** = Allocated Payroll + VoIP/AI Bot/Data Spend / Billable Leads (`N/A` when `0`)
   - **Cost Per Sale (`CPS`)** = Total Operating Spend / Qualifying Closed Sales & Active Policies (`N/A` when `0`)
   - **Campaign ROI %** = `(Recognized Revenue - Total Cost) / Total Cost` (`N/A` when `0`), exportable in 1 click to **Excel, CSV, PDF, or JSON**.

![Multi-Center BPO Contractual KPIs & Campaign Profitability Matrix (Accrual vs. Cash View) on /reports](C:/Users/abuba/.gemini/antigravity/brain/1231ede7-0208-4c07-8898-7061a51f8d2d/live_multi_call_center_bpo_profitability.png)
