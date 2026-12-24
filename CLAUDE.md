# Menya (frontend)

Frontend-only prototype for "Financial Behavior Intelligence Models for Financial Inclusion." No backend: all
data is mock, stored in React context and/or `localStorage`. Always use the `menya-design` skill for UI work.

Briefs in `docs/briefs/` are the source of truth for their areas — read the relevant one before building:

- `docs/briefs/auth.md` — sign-in, sessions, portal access.
- `docs/briefs/registration.md` — how Banks, SACCOs and Savings Groups self-register, and the Super Admin
  review queue.
- `docs/briefs/institution-portal.md` — the Bank/SACCO portal (`/bank`, `/sacco`).
- `docs/briefs/loan-officer-and-loan-file.md` — Loan Officer tools and the detailed loan file.
- `docs/briefs/institution-portal-v2.md` — branches, the permission model, data ownership and the Menya code.

## Rules

- For registration flows, follow `docs/briefs/registration.md`.
- For the Bank/SACCO portal (sidebar, nav, pages), follow `docs/briefs/institution-portal.md`.
- Institution data belongs to the institution. Menya staff see dataset status and quality only, never
  contents.
