# Menya — Institution Portal Brief (Bank / SACCO, prototype)

> This covers the portal a Bank or SACCO's own staff use once their institution is approved — `/bank` and
> `/sacco`. For how an institution gets to that point, see `docs/briefs/registration.md`. For auth and sessions,
> see `docs/briefs/auth.md`. This doc was written by reading the current codebase, not from an earlier source —
> treat it as a snapshot of what exists plus the intended page list, not as settled product requirements.

## Who uses it

Two roles, both created through registration + invite (`registration.md`):

- **Admin** — the institution's main account, set up from the invite link after Super Admin approval. Manages
  the team, loan products and data feeds.
- **Loan Officer** — invited by the Admin. Works customer applications and consent requests; doesn't manage
  team or institution-level settings.

Both land on `/bank/dashboard` or `/sacco/dashboard` after sign-in (same account type, `bank` or `sacco`, in
`src/lib/auth/portals.ts`), and are kept out of every other portal by `PortalGuard`.

## Current build status

The sidebar and chrome are built; the pages behind most links are still "Coming soon" placeholders.

- `layout.tsx` (bank and sacco) — wraps the portal in `PortalGuard`, then the same `AppSidebar` +
  `SidebarProvider`/`SidebarInset` + `SiteHeader` chrome the Super Admin portal uses — not the old
  `PortalPlaceholderShell`. The sidebar nav comes from `institutionNav(type, role, counts)` in
  `src/components/layout/nav-config.ts`; the institution's name shows under the logo; a Loan Officer doesn't
  see Loan Products or Team at all (`can()` from `src/lib/roles.ts`, hidden, not disabled); Consent Requests
  and Loan Applications carry live mock count badges from `src/lib/data/institution-nav-counts.ts`.
- `dashboard/page.tsx` — a bare welcome message reading the signed-in user from `useAuth()`. Still needs the
  real KPI-row dashboard described below.
- `customers`, `consent`, `uploads`, `applications`, `products`, `team`, `settings`, `help`, `notifications` —
  each exists only as a `ComingSoonPage` placeholder (`src/components/shared/coming-soon-page.tsx`), so every
  sidebar/header link resolves, but none of these pages have real content yet.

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
| `products` | The institution's own loan products that Menya scoring feeds into — Admin-only |
| `team` | Invite and manage Loan Officers — Admin-only |

Note: three older `.gitkeep`-only folders (`consent-requests`, `data-uploads`, `loan-products`) are leftover
from an earlier naming guess and are unused — the sidebar links to `consent`, `uploads` and `products` instead.

## Design notes carried over from the wider brief

- Desktop-first (unlike the mobile-first Member/Savings Group screens).
- Consent-first: no customer data shown or scored without a recorded consent; show consent status wherever a
  customer's data appears.
- Every score shown to a Loan Officer or Admin comes with its top plain-language reasons, never a bare number.
- Role-based visibility: a Loan Officer does not see `team` or `products` — enforced with `can(role, permission)`
  in `src/lib/roles.ts`, which hides the nav items rather than disabling them.

## Relationship to the Super Admin's `/admin/institutions` page

That page is a different thing: Menya's own Super Admin view of every institution on the platform (active,
pending, suspended), not the institution's own portal. It already has:

- Stat cards (active institutions, pending approval count, members scored, average consent rate).
- An `InstitutionsExplorer` table reading from `src/lib/data/institutions.ts` (static mock data, unrelated to
  `src/lib/registration/store.ts`'s self-registration queue).
- An `AddInstitutionSheet` for manually adding an institution.

`registration.md`'s Phase 3 ("Super Admin review queue") adds a "Pending review" tab to this same page, reading
from the registration store instead of (or alongside) the static mock list — that work has not started yet.
