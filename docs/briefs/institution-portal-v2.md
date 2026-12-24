# Menya — Institution Portal v2 Brief (Branches, Roles, Data Ownership, Menya Code)

> Builds on `docs/briefs/institution-portal.md` and `docs/briefs/loan-officer-and-loan-file.md`. Frontend-only
> prototype: mock data only, no backend, no new npm packages.

## Build status

- **Built (Part 1):** the permission model (`src/lib/roles.ts`), branches as a data concept
  (`src/lib/data/branches.ts`, seeded 4 for the bank / 2 for the SACCO), the new 7-item sidebar shape, and a
  branch switcher in the top bar (locked to one branch for `own_branch`-scoped roles, a picker for
  `all_branches`-scoped roles). Three new demo accounts: Branch Manager, Credit Analyst, Data Officer (all at
  Bank of Kigali).
- **Built (Part 2):** the Organisation page (`/{type}/organisation`, `src/features/institution/pages/organisation-page.tsx`),
  replacing the old `/team` page, with three URL-synced tabs:
  - **Branches** — list + add/edit (`BranchFormSheet`) + activate/deactivate. Admin only (`organisation:edit`);
    Branch Manager and Viewer (`organisation:view`) see it read-only.
  - **Team** — every team member (not just Admin/Loan Officer), invite with name/email/phone/role/branch/
    approval limit (`InviteMemberSheet`), resend invite, deactivate/reactivate, remove. `src/lib/data/institution-team.ts`
    now stores a status override per member instead of a hardcoded admin+officer-only base list.
  - **Roles** — the 6 default roles, member count per role, and their full permission matrix in an
    expandable row. Read-only: no "Create role" or matrix editor — see "Not yet built".
- **Not yet built:** custom roles and an editable permission matrix (the "This changes access for N people"
  warning from the spec applies to that and isn't needed for a read-only view), branch-aware filtering on any
  list or the dashboard's "Branch comparison" card, Data Connections (API connections, data quality —
  `/uploads` still has its old name internally and only covers bulk upload), the Menya-code flow for external
  applicants, and the Super Admin metadata-only dataset views. See the part-by-part plan below for where each
  lands.

---

## 1. DATA OWNERSHIP (applies everywhere)

- Each bank/SACCO owns its data and operations. Its customers, uploads, applications and decisions stay
  inside its own workspace.
- Menya (Super Admin) can see upload METADATA only: source, time, row counts, status, and quality scores.
  Never rows, names or values.
- Show a small "Your data stays with {institution}" trust note in the Data Connections page and in Settings,
  with a "What Menya can see" Sheet (plain-language list of what Menya sees and doesn't see).

## 2. BRANCHES (multi-branch institutions)

- The institution admin creates and manages branches: name, code, district/sector, address, branch manager,
  status (active/inactive).
- Everything is branch-aware: customers, applications, uploads, consent requests and team members belong to
  a branch.
- A global branch switcher in the top bar: "All branches" (Admin) or locked to the user's branch (Branch
  staff).
- Dashboard and lists get a Branch column/filter, and the Admin dashboard adds a "Branch comparison" card
  (applications, approval rate, PAR30, consent rate per branch).
- Seed the bank with 4 branches (e.g. Kigali HQ, Remera, Musanze, Huye) and the SACCO with 2.

## 3. TEAM, ROLES & PERMISSIONS (Admin)

- Team page (`/{type}/organisation?tab=team`):
  - Invite member: name, email, phone, branch(es), role, approval limit (if they can approve loans), then a
    mock invite link `/invite/[token]`.
  - Table: name, role, branch, approval limit (MoneyAmount), status (Invited/Active/Deactivated), last
    active, actions (Edit, Resend invite, Deactivate, Reassign work).
- Roles page (`/{type}/organisation?tab=roles`):
  - Default roles (can't be deleted): Institution Admin, Branch Manager, Loan Officer, Credit Analyst
    (reviews but can't decide), Data Officer (uploads + API), Viewer/Auditor (read only).
  - "Create role": name, description, and a permissions matrix grouped by area (Customers, Consent, Data,
    Applications, Decisions, Products, Organisation, Settings) with View / Create / Edit / Approve toggles,
    plus scope (Own branch / All branches) and an approval limit option.
  - Show the member count per role; editing a role shows "This changes access for 6 people" before saving.
- Replace the simple admin/loan_officer logic in `src/lib/roles.ts` with a permission-based model:
  `can(role, area, level)` reads the role's permission matrix. Update the sidebar and all pages to use it.
- Add demo accounts for Branch Manager (Remera), Credit Analyst and Data Officer to the Demo accounts panel.

## 4. SIDEBAR (max 7)

Admin: Dashboard · Customers · Consent Requests · Data Connections · Loan Applications · Loan Products ·
Organisation (tabs: Branches, Team, Roles). Other roles see only what their permissions allow. Footer:
Settings, Help, user card (role pill + branch), Logout. Replace "Data Uploads" with "Data Connections"
(section 6). Keep Portfolio as a tab in Loan Applications for admins and branch managers, and as its own item
for Loan Officers.

## 5. MENYA CODE: CREDIT FOR EXTERNAL USERS

People who aren't the bank's customers yet can get a Menya code from the Member app and bring it to any
bank/SACCO to apply for credit.

- Top-bar button "Enter Menya code" + an "Add with Menya code" button on Customers.
- Code format: `MNY-XXXX-XXXX` (mock). Valid demo codes: `MNY-7K4Q-2P9D` (member), `MNY-GRP-5T8W` (savings
  group member). `MNY-EXPI-RED0` shows expired.
- The flow (Dialog → page):
  1. Enter code (InputOTP-style grouped input or a formatted input) + "Ask the person to share the code from
     their Menya app".
  2. Verification: show the person's name, masked phone, and what they agreed to share (categories +
     "valid until"), then the officer confirms with "I'm with this person" (simulated SMS code to the
     person: demo code 123456).
  3. Shared profile view (read-only, labelled "Shared via Menya code · expires {date}"): inclusion score,
     repayment risk, ScoreExplainer, behaviour summaries, savings group record, affordability estimate. Data
     comes from Menya (MoMo, savings group, other sources), not from the bank.
  4. Actions: "Start loan application" (opens a new application prefilled, source = Menya code) and "Add as
     {person}" (creates a customer record in the chosen branch).
- The access is time-limited and scoped. When it expires, the shared profile locks with the usual
  consent-ended notice.
- The applications list gets a "Source" column (Bank data / Menya code) and a filter.
- Every code lookup is logged in the institution's Activity (who, when, which branch).

> Note: an earlier, simpler version of this already exists as "Profile Lookup" (`/{type}/lookup`, Loan
> Officer only, codes like `MNY-7F3K9Q`) — see `docs/briefs/institution-portal.md`. This section's richer
> flow (verification step, SMS confirmation, "Add as customer", Source column, Activity logging) replaces or
> extends it when this part is built.

## 6. DATA CONNECTIONS (`/{type}/data`, replaces Data Uploads)

Tabs: Overview · Bulk upload · API connections · Data quality.

- Overview: per-source cards showing connection method (Bulk upload or API), last sync, status
  (Healthy / Delayed / Failed), records this month, and a quality score.
- Bulk upload: the existing upload stepper and history (keep everything already built), plus a branch
  selector in step 1.
- API connections:
  - "New connection": source (Core banking, MoMo, SACCO ledger), environment (Sandbox/Live), sync frequency
    (real-time webhook / hourly / daily), branch scope → generate a mock API key (shown once, copy button) +
    webhook URL + a short code sample (curl) for `POST /v1/uploads`.
  - Connections table: name, source, environment badge, key (`mnya_live_••••4f2a`), last sync, records
    synced, error rate, status, actions (Test connection (simulated), Pause, Rotate key, Revoke with
    type-to-confirm).
  - Sync log Sheet per connection: time, records, accepted, skipped (no consent), errors.
- Data quality (for the institution's own team): per source, completeness %, validity %, freshness (days
  since last data), duplicate rate and consent coverage %, with plain tips ("12% of rows are missing phone
  numbers, so add them to match more customers").
- Permissions: Data Officer and Admin can manage. Others view only.

## 7. SUPER ADMIN: DATASET STATUS & ACCURACY ONLY

Update `/admin/data-apis` and the institution detail page:

- Per institution and source: last upload/sync, method (Bulk/API), status, rows received, % accepted /
  skipped / errors, completeness, validity, freshness, duplicate rate, consent coverage, and a 30-day quality
  trend chart.
- A "Data quality" score per institution (e.g. 92/100) with flags ("Freshness: MoMo data 9 days old").
- NO way to open, preview or download rows. Show a lock note: "Contents stay with {institution}. Menya sees
  status and quality only."
- Branch breakdown shows counts and quality only.
- Quality drops create alerts in Alerts & Incidents (category `data_feed`).

## DATA

Extend the mocks: branches, team members with roles, branches and limits, custom roles with permission
matrices, Menya-code profiles (2 valid, 1 expired), API connections with sync logs, data-quality metrics per
source and branch, and Super Admin metadata-only views. Use realistic Rwandan names and places.

## RULES

- Consent and the Menya code are the only ways to see a person's data; both are time-limited and logged.
- Branch scope is enforced in every list, count and chart.
- Tokens only (no hex); amounts in MoneyAmount; IDs, keys and numbers in font-mono tabular; status never
  shown by colour alone; calm, friendly copy.
- Reuse shared components; add new shared ones only when needed (e.g. BranchSwitcher, PermissionMatrix,
  CodeInput, QualityScore) in `src/components/shared/`.
- Empty, loading and error states everywhere. Responsive.

## Build order

1. Briefs update + permission model (`roles.ts`) + branches + sidebar + branch switcher ← **done**
2. Organisation page: Branches, Team, Roles + new demo accounts ← **done** (permission matrix is read-only;
   no custom-role editor)
3. Data Connections: overview, bulk upload (moved), API connections, data quality
4. Menya code flow + shared profile + application source
5. Super Admin metadata-only dataset status & quality views + alerts
