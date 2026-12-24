# Menya — Institution Portal Brief (Bank / SACCO, prototype)

> This covers the portal a Bank or SACCO's own staff use once their institution is approved — `/bank` and
> `/sacco`. For how an institution gets to that point, see `docs/briefs/registration.md`. For auth and sessions,
> see `docs/briefs/auth.md`. For Loan Officer-specific tools (their dashboard, approval limits, Portfolio) and
> the detailed loan file, see `docs/briefs/loan-officer-and-loan-file.md`. For branches, the permission model,
> data ownership and the Menya code, see `docs/briefs/institution-portal-v2.md`. This doc was written by
> reading the current codebase, not from an earlier source — treat it as a snapshot of what exists plus the
> intended page list, not as settled product requirements.

## Who uses it

Six roles now, all permission-based (`src/lib/roles.ts`) rather than a hardcoded admin/loan_officer check —
see `docs/briefs/institution-portal-v2.md` for the full model:

- **Institution Admin** — the institution's main account, set up from the invite link after Super Admin
  approval. Full access across every branch, except deciding on applications (reviews only).
- **Branch Manager** — runs one branch: its customers, applications and decisions. Scoped to that branch.
- **Loan Officer** — invited by the Admin. Works assigned customers and decides on applications within their
  approval limit. Has its own 7-item sidebar and "My work" dashboard — see
  `docs/briefs/loan-officer-and-loan-file.md`.
- **Credit Analyst** — reviews applications and adds notes, but can't decide.
- **Data Officer** — manages data uploads and API connections across every branch.
- **Viewer / Auditor** — read-only, across every branch.

All created through registration + invite (`registration.md`).

Both land on `/bank/dashboard` or `/sacco/dashboard` after sign-in (same account type, `bank` or `sacco`, in
`src/lib/auth/portals.ts`), and are kept out of every other portal by `PortalGuard`.

## Current build status

The sidebar and chrome are built; the pages behind most links are still "Coming soon" placeholders.

- `layout.tsx` (bank and sacco) — wraps the portal in `PortalGuard`, then the same `AppSidebar` +
  `SidebarProvider`/`SidebarInset` + `SiteHeader` chrome the Super Admin portal uses, plus a `BranchSwitcher`
  in the header for the new permission model's branch scope. The sidebar nav comes from
  `institutionNav(type, role, counts)` in `src/components/layout/nav-config.ts`, built per-area from
  `can(role, area, level)` in `src/lib/roles.ts` (not hardcoded role checks) — each of the six roles sees only
  what its permission matrix allows, up to 7 items: Dashboard, {Customers/Members}, Consent Requests, Data
  Connections (label only — route is still `/uploads`, the real `/data` rebuild is `institution-portal-v2.md`
  part 3), Loan Applications, Loan Products (Admin can add/edit/approve; Loan Officer can only propose a new
  one for Admin to approve — see below), Organisation
  (replaces the old Team page — real now, see `institution-portal-v2.md`). Loan Officer additionally gets
  Profile Lookup, which
  stays role-specific rather than permission-matrix-driven. Portfolio is not a sidebar item — it's a tab on
  the Customer Detail page, Loan Officer only, see `docs/briefs/loan-officer-and-loan-file.md`. The
  institution's name shows under the logo; Consent Requests and Loan Applications carry live mock count
  badges from `src/lib/data/institution-nav-counts.ts`.
- `dashboard/page.tsx` (`src/components/institution/dashboard.tsx`) — branches by role: Loan Officer gets a
  personal "My work" dashboard (`src/features/institution/pages/officer-dashboard.tsx`); every other role
  (including the three new ones) currently gets the Admin KPI-row + charts dashboard described below — none
  of them have their own dashboard yet. See `docs/briefs/loan-officer-and-loan-file.md` (A2).
- `customers`, `consent`, `uploads`, `applications`, `products`, `settings`, `help` are real pages now, for
  both bank and sacco. `uploads` is the institution's own data pipeline only (connect a source or upload a
  file for its own consented customers) — it's unrelated to `lookup`, below. The old `/team` page still
  exists and still works (Admin-only), but nothing links to it anymore — `organisation` is its replacement
  and is currently a placeholder.
- Branch scoping is **not** wired into any list yet: `getCustomers`/`getApplications`/etc. still return every
  record for the institution regardless of the selected branch, and officer-style scoping only checks
  `role === "loan_officer"` literally. The branch switcher persists a selection but nothing reads it yet —
  see `docs/briefs/institution-portal-v2.md` part 2+.
- `lookup` (Loan Officer only) — enter another person's Menya profile code to view their score and start a
  loan application for them, even though they aren't an existing customer of this institution. Backed by
  `src/lib/data/external-profiles.ts` (seeded profiles with lookup codes) and
  `src/lib/data/external-applications.ts` (creates a normal `LoanApplication`, tagged `isExternal`, that then
  flows through the same Applications list/detail/decision pipeline as everyone else's).
- `portfolio` (Loan Officer only, in its own sidebar) is still a `ComingSoonPage` placeholder — see
  `docs/briefs/loan-officer-and-loan-file.md` (A5). `notifications` is also still a placeholder.

Still to design and build, as real pages:

| Route | Intended purpose |
|---|---|
| `dashboard` | Overview: KPI row, recent activity, and (per `registration.md`'s "After approval" phase) a
  first-login "Get started" checklist on an Admin's first visit |
| `applications` / `applications/[id]` | Loan applications list, then a customer's application and the
  inclusion score behind it, with plain-language reasons |
| `customers` / `customers/[id]` | List of consented customers, then one customer's consented profile: who
  they are, what's been consented, their score history |
| `consent` | Every consent request this institution has sent, and its status (pending / accepted / declined /
  withdrawn) — this is where `/consent/[token]` decisions should eventually show up |
| `uploads` | Upload or review the records this institution sends Menya to score (see
  `dataAgreements.dataSources` in `registration.md`) |
| `products` | The institution's loan products. Admin can add/edit/approve; Loan Officer can propose a new
  one for Admin to approve, with Menya's plain-language take on the proposal shown to both |
| `organisation` | Branches, Team and Roles (3 tabs) — see `institution-portal-v2.md` |

Note: three older `.gitkeep`-only folders (`consent-requests`, `data-uploads`, `loan-products`) are leftover
from an earlier naming guess and are unused — the sidebar links to `consent`, `uploads` and `products` instead.

## Design notes carried over from the wider brief

- Desktop-first (unlike the mobile-first Member/Savings Group screens).
- Consent-first: no customer data shown or scored without a recorded consent; show consent status wherever a
  customer's data appears.
- Every score shown to a Loan Officer or Admin comes with its top plain-language reasons, never a bare number.
- Role-based visibility: nav items and page access are driven by `can(role, area, level)` in
  `src/lib/roles.ts` (hidden, not disabled) — see `institution-portal-v2.md` for the full permission model.

## Relationship to the Super Admin's `/admin/institutions` page

That page is a different thing: Menya's own Super Admin view of every institution on the platform (active,
pending, suspended), not the institution's own portal. It already has:

- Stat cards (active institutions, pending approval count, members scored, average consent rate).
- An `InstitutionsExplorer` table reading from `src/lib/data/institutions.ts` (static mock data, unrelated to
  `src/lib/registration/store.ts`'s self-registration queue).
- An `AddInstitutionSheet` for manually adding an institution.

`registration.md`'s Phase 3 ("Super Admin review queue") adds a "Pending review" tab to this same page, reading
from the registration store instead of (or alongside) the static mock list — that work has not started yet.
