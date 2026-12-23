# Menya (frontend)

Frontend-only prototype for "Financial Behavior Intelligence Models for Financial Inclusion." No backend: all
data is mock, stored in React context and/or `localStorage`. Always use the `menya-design` skill for UI work.

Briefs in `docs/briefs/` are the source of truth for their areas — read the relevant one before building:

- `docs/briefs/auth.md` — sign-in, sessions, portal access.
- `docs/briefs/registration.md` — how Banks, SACCOs and Savings Groups self-register, and the Super Admin
  review queue.
- `docs/briefs/institution-portal.md` — the Bank/SACCO portal (`/bank`, `/sacco`).

## Rules

- For registration flows, follow `docs/briefs/registration.md`.
- For the Bank/SACCO portal (sidebar, nav, pages), follow `docs/briefs/institution-portal.md`.
