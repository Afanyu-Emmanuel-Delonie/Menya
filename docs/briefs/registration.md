# Menya — Self-Registration Brief (Prototype, frontend only)

> Read this file before building anything registration-related. See `auth.md` for the base authentication system
> this builds on, and `institution-portal.md` for the Super Admin institutions page this plugs into.
> Always use the `menya-design` skill for UI work.
> **This is a frontend-only prototype**: no backend, no API changes, no new npm packages. All data is mock, stored
> in React context + localStorage like the rest of the auth mock.
> **Amendment (see auth.md):** nobody signs in with a phone number — phone is only ever used to receive a
> one-time SMS verification code while registering, never as a recurring login credential. Flow B below still
> verifies the leader's phone with an SMS code, but the account it creates signs in afterwards with email +
> password, not PIN.

## Task

Build self-registration for Banks, SACCOs and Savings Groups, plus the Super Admin review queue.

- Banks and SACCOs can now self-register at `/register/institution` — they are no longer invite-only on the way
  in, though the actual Admin account is still created through an invite link once Menya approves the
  application (same invite mechanism as before).
- `/register/group` follows the 6-step flow in Flow B below (not yet rebuilt — still on its earlier two-step
  version pending Phase 2 of this brief).

## Flow A: Bank / SACCO — `/register/institution` (desktop-first stepper)

Progress stepper at the top. Answers are saved in localStorage after each step (Back/Next keeps them). Each step
is validated with Zod + React Hook Form.

1. **Start**: choose Bank or SACCO (two large selectable cards). The choice changes wording via
   `src/features/institution/config.ts`.
2. **Organisation details**: legal name, licence/registration number, TIN, head-office district (select of
   Rwanda's districts), number of branches.
3. **Admin contact**: full name, job title, work email, phone (+250 format). Note: "This person becomes your
   first Admin."
4. **Documents**: `FileUploadDropzone` for operating licence (bank) or cooperative registration (SACCO),
   business registration certificate and authorisation letter. PDF/JPG/PNG, max 5 MB each. Show file name, size
   and remove. Files are mock (only names are stored).
5. **Data & agreements**: data sources to send (checkboxes from `config.dataSourceOptions`), expected records
   per month (select), and two required checkboxes: data-processing agreement and Menya consent policy (each
   opens a Sheet with short plain-language text).
6. **Review & submit**: every section summarised with an "Edit" link that jumps to that step. On submit, show a
   reference number (e.g. `MNY-INST-2026-0142`) and go to `/pending` with `type=institution`.

## Flow B: Savings Group — `/register/group` (mobile-first, one question per screen, 44px+ tap targets, very
simple words)

1. Leader signs up: phone, then SMS code (demo code `123456`, shown in a toast) — this only verifies the phone,
   it does not become a login credential.
2. Group details: group name, district → sector → cell, year started, number of members.
3. Leadership: chair, secretary, treasurer (name + phone each; the leader is pre-filled as one of them).
4. Savings rules: contribution amount (RWF, `font-mono`), how often they meet (weekly / every 2 weeks /
   monthly), cycle length (months), "Do you give loans to members?" yes/no.
5. Terms & consent: plain-language card covering what Menya does with group data, and that "Every member gives
   their own consent. The leader can't consent for others." Required checkbox.
6. Create an email + password for the leader's account (not a PIN — see the amendment above), then submit, then
   `/pending` with `type=group` and a reference number.

**Status: not yet built.** `/register/group` today is still its earlier two-step version (phone → SMS code →
group details → PIN), predating the "no phone login" amendment. Rebuilding it to the 6-step flow above, with
password instead of PIN, is Phase 2 of this brief.

## `/pending`

Friendly status page: reference number, what happens next, how long it usually takes ("1–2 working days" demo
copy), and a status timeline (Submitted → In review → Approved). If changes were requested, show the reviewer's
note and a "Fix and resubmit" button that reopens the right step. If rejected, show the reason with calm
wording: never "rejected" harshly — "We couldn't approve this application" + the reason.

**Status: built for Flow A** (institution applications, read via `?type=institution&ref=...`). The legacy
group-pending-approval case (a signed-in group leader whose account has `pendingApproval: true`) still works as
before. Once Flow B is rebuilt, its submissions should read the same way Flow A's do (`?type=group&ref=...`)
instead of relying on a signed-in user.

## Super Admin review queue (inside the existing `/admin/institutions` page)

- Add a "Pending review" tab with a count badge. List: name, type (Bank / SACCO / Savings group), district,
  submitted, reference number.
- The review screen (Sheet or detail page) shows all submitted answers, document names (mock preview) and a
  checklist (licence number provided, documents uploaded, agreements accepted).
- Actions:
  - **Approve** (confirm dialog): status becomes active. For Bank/SACCO, create a mock invite and show the demo
    link `/invite/[token]`. For groups, unlock the leader's account.
  - **Request changes**: pick a step and write a note. The applicant's `/pending` shows it.
  - **Reject**: reason required. The applicant's `/pending` shows it.
- Every decision is written to the mock audit store (visible in Audit Logs) and shows a toast.

**Status: not yet built.** This is Phase 3 of this brief. `src/lib/registration/store.ts` already has
`setApplicationStatus()` ready for these actions to call.

## After approval

- **Bank/SACCO admin**: `/invite/[token]` → set password → 2-step code → first-login "Get started" checklist
  card on the dashboard: Invite loan officers · Add loan products · Upload first data · Send first consent
  requests (each links to its page and ticks off when done; the card can be dismissed).
- **Savings group leader**: dashboard card "Invite your members" with a share code (e.g. `GRP-7K4Q`) and a
  pre-written SMS message to copy. Members join at `/join/[code]` (phone → code → their own consent screen —
  no PIN, per the amendment).

**Status: not yet built.** This is Phase 4 of this brief, alongside the demo-data seeding below.

## Demo data

Seed the queue with 3 pending applications (1 bank, 1 SACCO, 1 savings group) and 1 "changes requested"
example. Add a demo account for the changes-requested group to the Demo accounts panel.

**Status: not yet built** (Phase 4).

## Rules

- Links on `/login`: "Register your bank or SACCO" and "Register your savings group" (there is no `/login/phone`
  any more — see the amendment above).
- Tokens only (no hex). Reuse the shared components (`Stepper`, `FileUploadDropzone`, `ConfirmDialog`,
  `StatusBadge`, `StatusTimeline`, `EmptyState`). Check `src/components/shared` first.
- Errors under fields with `aria-describedby`; focus the first error; correct `autocomplete`/`inputMode`.
- Calm, friendly copy. Never say "rejected" harshly: "We couldn't approve this application" + the reason.
- Empty, loading and error states everywhere.

## References studied

- **Stripe** account onboarding — progressive, per-step-validated business details collection (business type →
  business info → identity/documents), each step updating the account object before moving on. Borrowed: the
  step-validated stepper shape for Flow A.
- **Mercury** business application — submit, then a status timeline in the dashboard ("In Review" = received and
  being reviewed), decision usually within 1–2 business days. Borrowed: the status-timeline + "1–2 business
  days" copy on `/pending`.
- **Revolut** phone sign-up — phone number → SMS verification code → set a passcode, with a resend fallback.
  Borrowed: the phone-then-SMS-code shape for Flow B's one-time verification step (not for recurring sign-in,
  per the amendment).

## Build order

1. Flow A (Bank/SACCO stepper) + `/pending` — **done**.
2. Flow B (Savings group, rebuilt to the 6-step flow, email+password instead of PIN) — not started.
3. Super Admin review queue — not started.
4. After-approval steps + demo data — not started.

Run `npm run lint` and `npx tsc --noEmit` after each part, then go through the `menya-design` checklist.
