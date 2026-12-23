# Menya — Authentication Brief (Prototype, frontend only)

> Read this file in full before building anything auth-related.
> Always use the `menya-design` skill for UI work.
> **This is a clickable prototype. No backend, no real security.** Auth is simulated in the browser so reviewers
> can experience every flow and every account type.
> For registration flows specifically (how Banks, SACCOs and Savings Groups get an account), follow
> `docs/briefs/registration.md` — this file covers sign-in, sessions and portal access, which registration
> ultimately feeds into.

## 1. Goals

1. Show a realistic sign-in experience for every account type.
2. After sign-in, each user lands in their own portal and is redirected away from portals that aren't theirs.
3. Every screen, state and error message is designed and clickable: wrong password, wrong code, lockout,
   expired link, pending approval.
4. All logic is mocked on the frontend: no database, no API, no hashing, no tokens, no server actions, no new
   packages.

Out of scope: real passwords, real SMS/email, encryption, API protection, rate limiting.

## 2. Hard rule: nobody signs in with a phone number

Every account type — including Savings Group leaders and members — signs in with **email + password**. A phone
number is only ever used to receive a one-time SMS verification code during registration or an identity-reset
flow (`/forgot-pin` is legacy and pending removal once Flow B in `registration.md` is rebuilt). It is never a
recurring login credential, and there is no `/login/phone` page.

This replaced an earlier design where members and savings groups signed in with phone + PIN. That mechanism is
being phased out account type by account type as `registration.md`'s flows are rebuilt; see that file's
"Status" notes for what still uses PIN internally.

## 3. Account types & how they get an account

| Account type | Portal | How the account is created | Self-register? |
|---|---|---|---|
| Super Admin | `/admin` | Pre-made (no sign-up) | No |
| Bank Admin / Loan Officer | `/bank` | Applies at `/register/institution`, reviewed by Super Admin, then invited | Yes (since this brief's registration amendment — see `registration.md`) |
| SACCO Admin / Loan Officer | `/sacco` | Same as Bank | Yes |
| Inclusion Partner | `/inclusion` | Invited directly by Super Admin | No |
| Savings Group leader / member | `/group` | Leader applies at `/register/group`, reviewed, then signs in; members join with a code | Yes (leader) |
| Member | `/member` | No public self-registration on this web app — the web is for institutions (banks, SACCOs, savings groups); this account type exists only for demo/portal purposes | No |

All staff and institution sign-in uses email + password, then a 6-digit 2FA code. Savings-group leaders/members
use the same email + password + 2FA code once their account exists.

## 4. Pages (all in `src/app/(auth)/`, all client-side)

Auth pages share an `AuthShell` layout: a single centered column with the Menya logo above the form — no
split-panel brand imagery.

| Route | What it shows |
|---|---|
| `/login` | Email + password sign-in for every account type, plus "Register your bank or SACCO" and "Register your savings group" links, plus a Demo accounts panel |
| `/verify` | 6-digit code screen. Copy adapts: "Enter your 2FA code" for password sign-ins, "Enter your verification code" for phone-based registration/verification steps. "Didn't receive the code? Resend in 30s" (plain text, no progress bar), becoming a "Resend" link once the timer ends |
| `/register/institution` | Bank/SACCO self-registration — 6-step desktop stepper. See `registration.md` |
| `/register/group` | Savings Group self-registration. Currently a legacy 2-step flow (phone → code → group details → PIN); due to be rebuilt per `registration.md`'s Flow B |
| `/join/[code]` | Join a savings group with an invite code |
| `/invite/[token]` | Staff invite: shows institution + role → set password (strength meter) → done |
| `/forgot-password` | Enter email → "If an account exists, we sent a link" |
| `/reset-password/[token]` | New password + confirm → success → back to sign-in |
| `/forgot-pin` | Legacy phone-based PIN reset — pending removal once Flow B no longer uses PIN |
| `/consent/[token]` | Consent request from an SMS: who is asking, what data, how long → verify phone with a code → Accept / Decline → confirmation |
| `/pending` | Dual purpose: `?type=institution&ref=...` shows a self-registration application's status (reference number, timeline, changes-requested/rejected notes); otherwise shows the legacy signed-in group-leader "awaiting approval" screen |
| `/locked` | "For your safety, we've paused sign-in for 15 minutes." |
| `/403` | "This page isn't part of your account" + button to the user's own portal home |

Individual-member self-registration (a standalone `/register` page) was removed — the web app is for
institutions, and the "Member" account type now exists only so its portal can be demoed with a seeded account.

## 5. How the mock works

```
src/lib/auth/
  mock-users.ts      ← demo accounts (plain values; it's a prototype)
  auth-context.tsx   ← AuthProvider (React context): user, startPasswordSignIn, startPhoneFlow,
                       verifyCode, completePin, signOut, failedAttempts
  use-auth.ts        ← useAuth() hook
  portal-guard.tsx   ← client component used in each portal layout
  portals.ts         ← accountType → portal home + path prefix
src/lib/registration/
  store.ts           ← mock application queue + per-step draft, for self-registration (see registration.md)
```

- **Session:** the signed-in user is stored in `localStorage` (`menya_demo_user`) so a refresh keeps you signed
  in. Sign-out clears it.
- **Codes:** the correct 2FA/SMS code is always `123456`. In demo mode, a toast shows it.
- **Lockout:** 5 failed attempts (password, code, or PIN) → `/locked`. Resets on reload.
- **PortalGuard:** wraps every portal layout (`/admin`, `/bank`, `/sacco`, `/inclusion`, `/group`, `/member`).
  - Not signed in → redirect to `/login` (the only sign-in page).
  - Signed in to a different portal → redirect to `/403`.
  - Shows a centred skeleton while checking.
- **Links with tokens** (`/invite/[token]`, `/reset-password/[token]`, `/consent/[token]`): any token works
  except `expired`, which shows the "This link has expired" state.
- **User menu:** shows name, role pill and portal, plus Sign out (with a confirm).

No `proxy.ts`/`middleware.ts` auth logic, no API route changes, no cookies, no new npm packages beyond what was
already added (`input-otp`, `alert`, `progress`).

## 6. Demo accounts (`src/lib/auth/mock-users.ts`)

| Account | Sign in with | Password |
|---|---|---|
| Super Admin | admin@menya.rw | `demo1234` |
| Bank Admin (Bank of Kigali mock) | admin@bk.menya.test | `demo1234` |
| Bank Loan Officer | officer@bk.menya.test | `demo1234` |
| SACCO Admin (Umurenge SACCO Nyarugenge mock) | admin@sacco.menya.test | `demo1234` |
| SACCO Loan Officer | officer@sacco.menya.test | `demo1234` |
| Inclusion Partner | partner@inclusion.menya.test | `demo1234` |
| Savings Group leader (Twiyubake Savings Group) | leader@twiyubake.menya.test | `demo1234` |
| Savings Group member | member@twiyubake.menya.test | `demo1234` |
| Member | grace@menya.test | `demo1234` |
| Pending group (shows `/pending`) | leader@abadacogora.menya.test | `demo1234` |

All 2FA/SMS codes: `123456`.

## 7. Design & copy

- **AuthShell:** single centered column, Menya wordmark + logo above the title, no side brand panel.
- One primary button per screen. Show/hide password. Caps-lock hint. Password strength meter on "set password"
  screens.
- Code input: shadcn `InputOTP`, visually separated boxes (each digit its own rounded square with a gap), 6
  slots for 2FA/SMS codes, `autoComplete="one-time-code"`, auto-submit when full.
- Subtitles and link copy never name which institution types the platform serves (no "for banks, SACCOs and
  staff" wording) — generic, action-focused copy only ("Enter your work email and password to continue").
- Errors appear under the field and are linked with `aria-describedby`, with focus moved to the first error.
- Phone numbers are masked in messages: "We sent a code to •••• 482".
- Calm, friendly tone everywhere. No alarming wording.

## 8. Build order so far

1. **Mock core + staff/phone screens + portal guards** — done.
2. **Self-registration for institutions and savings groups, Super Admin review queue** — see
   `docs/briefs/registration.md` for status (Flow A done, Flows B–D not started).
3. **Security settings** mock screens in each portal — not started.

### Acceptance checks

- [x] Demo staff and savings-group accounts sign in with email + password and land on the right portal home.
- [x] A Loan Officer opening `/admin/dashboard` sees `/403`. Opening any portal while signed out goes to
  `/login`.
- [x] A wrong password or code shows an error. 5 failures show `/locked`.
- [x] `/invite/expired` shows the expired state.
- [x] Refreshing keeps you signed in. Sign out returns you to `/login`.
- [ ] Accepting a consent link shows "Accepted" on a bank's Consent Requests page (that page doesn't exist yet).
