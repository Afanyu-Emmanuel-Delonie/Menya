# Menya — Loan Officer Tools & Detailed Loan File Brief (Bank / SACCO, prototype)

> Companion to `docs/briefs/institution-portal.md` (the Bank/SACCO portal's "Who uses it", sidebar and page list
> sections point here for Loan Officer specifics and the full loan file). Frontend-only prototype: mock data
> only, no backend, no new npm packages.

## Build status

- **Built:** Part A1 (Loan Officer sidebar) and A2 (the officer "My work" dashboard at `/{type}/dashboard`
  when signed in as a Loan Officer).
- **Changed from the original plan below:** Portfolio is **not** a standalone page or sidebar item. It's a
  tab on the Customer Detail page (`/{type}/customers/[id]`, "Portfolio" tab), shown only when the signed-in
  user is a Loan Officer, scoped to that one customer's approved loan (summary, risk change since approval,
  early warnings, a 6-month repayment grid) rather than the officer's whole book in one table. See
  `getCustomerPortfolio` in `src/lib/data/customer-portfolio.ts`. A3–A5 below describe the original,
  broader design (an aggregate `/{type}/portfolio` page) — treat A5 and any other standalone-Portfolio
  references as superseded by this.
- **Not yet built:** A3 (approval limits & escalation), A4 (case notes/requests/visits/follow-up persistence —
  today's dashboard only *reads* seeded follow-ups, it has no way to create one yet), and all of Part B (the
  detailed loan file redesign) and Part C (applications list updates).

---

## PART A: LOAN OFFICER TOOLS (both /bank and /sacco)

### A1. SIDEBAR (Loan Officer)
Dashboard · Customers · Consent Requests · Data Uploads (history only) · Loan Applications. Portfolio is a
tab inside each customer's own detail page, not a sidebar item — see "Build status" above.

### A2. "MY WORK" DASHBOARD (officer version of /{type}/dashboard)
- Greeting H1 "Good morning, {first name}" + subtitle "{n} files need you today".
- My work queue (main card): tasks sorted by urgency: new applications to review, files waiting on documents,
  follow-ups due, consents expiring for my customers, early-warning alerts on my loans. Each task: icon, title,
  customer (masked ID), due/SLA timer (font-mono, amber after 48h, red after 72h) and one action button.
- KPI row: Assigned applications · Decided this week · Average decision time · My approval rate.
- My performance card: decisions vs Menya recommendation (followed / overridden + top override reasons). Calm
  and factual, not a leaderboard.
- Follow-ups calendar strip (next 7 days): customer visits, calls and document deadlines.

### A3. APPROVAL LIMITS & ESCALATION
- Each officer has an approval limit in mock data (e.g. up to 2,000,000 RWF).
- Above the limit, "Approve" becomes "Recommend & escalate to Admin" with a required note.
- Escalated files show an "Awaiting admin" badge, and the admin sees them on their dashboard in "Needs attention".

### A4. CASE NOTES, REQUESTS & VISITS (inside the loan file)
- Notes: timestamped internal notes with @mention of the admin (mock notification badge).
- Request info: pick missing documents or questions, preview the SMS the applicant will receive, then status
  changes to "Needs info" with a countdown.
- Field visit log (useful for SACCOs and rural members): date, location (district/sector), visit type, what was
  checked (business seen, stock, household), photo placeholders, outcome.
- Follow-up reminders: set a date and reason; it appears in the My work queue and calendar.

### A5. PORTFOLIO (/{type}/portfolio): monitor loans the officer approved
- KPIs: Active loans · Outstanding (RWF) · On-time repayment rate · Portfolio at risk > 30 days (PAR30 %).
- Table: customer (masked), product, amount, disbursed, next payment, days late, current Menya risk (with
  change arrow), status (On track / Watch / Late).
- Early-warning panel: customers whose behaviour changed since approval, explained in plain words ("MoMo income
  down 35% in the last 2 months", "Missed 2 savings group contributions"), with actions Call · Schedule visit ·
  Add note.
- Chart: on-time vs late repayments over 6 months (kivu-800 / warning).

---

## PART B: DETAILED LOAN FILE (/{type}/applications/[id])

Layout: a sticky header, then main content (8 cols) with tabs, and a sticky DecisionPanel (4 cols) on the right.

### STICKY HEADER
Applicant name + MaskedId, product, requested amount and term, status badge, SLA timer, assigned officer,
consent badge (with expiry), and actions: Add note · Request info · Schedule visit.

### SUMMARY STRIP (top of main content, 4 small cards)
Menya recommendation (Approve / Approve with changes / Decline, with a short reason) · Repayment risk (e.g.
"Low · 6% chance of 30+ days late") · Affordability ("Can afford up to 85,000 RWF/month") · Data confidence
(High / Medium / Low, based on months of data and sources).

### TABS

1. **Overview**
   - Applicant profile: district, customer since, accounts/products held, savings group membership,
     employment/business type (from mock data).
   - Request: product, amount, term, purpose, collateral/guarantors (SACCO), requested vs Menya-suggested
     amount and term side by side.
   - ScoreExplainer: top 5 factors with up/down impact bars and plain-language text, plus "What would improve
     this score" (2–3 tips).
   - Risk flags: neutral, factual flags with an explanation and a "Mark as reviewed" toggle (e.g. "Account
     opened less than 6 months ago", "Irregular large cash withdrawals in Oct"). Never judgemental wording.

2. **Cash flow**
   - 12-month chart of inflows vs outflows (bars) with a net line.
   - Income stability: average monthly income, variability (Stable / Seasonal / Irregular), main income sources
     (salary, business sales, MoMo received, remittances) as a breakdown.
   - Spending breakdown by category (bills, transfers out, cash-out, merchant payments, loan repayments).
   - Seasonality note when relevant (e.g. "Income peaks after harvest in Jan and Jul", for agricultural SACCO
     members).

3. **Behaviour**
   - Savings: savings group contribution consistency (12-month dot grid of paid/missed), balance trend.
   - MoMo activity: transactions per month, active months, P2P vs merchant split.
   - Repayment history: past loans (amount, on-time %, days late max) as a mini timeline.
   - Each section ends with one plain-language takeaway.

4. **Affordability**
   - Monthly disposable income = average income − regular obligations (shown as a simple waterfall).
   - Existing debt and debt-to-income ratio (gauge: Healthy / Stretched / High).
   - Suggested instalment cap (e.g. 35% of disposable income) → maximum amount for each term.
   - Interactive calculator: sliders for amount and term (within product limits), showing instalment, total
     repayment, interest (from the product rate) and a "fits / tight / over" indicator, plus a repayment
     schedule table (month, instalment, balance).
   - Stress test toggle: "If income drops 20%" recalculates fit.

5. **Products**
   - The requested product vs Menya's best 2–3 matches: rate, max amount, term, instalment at the suggested
     amount, fit score and reason. "Switch to this product" updates the request (logged in the timeline).

6. **Benchmarks**
   - How this applicant compares with similar approved customers (same segment/district, aggregate only):
     income, savings consistency, score. Small bars with the median marker. Note: "Comparison uses anonymous
     group averages."

7. **Documents**
   - Checklist per product (ID copy, proof of income/business, guarantor forms for SACCO, etc.): Received /
     Missing / Requested, with upload (mock) and preview.

8. **Activity & audit**
   - Timeline of everything: submitted, Menya scored (model name + version, e.g. "Repayment Risk v1.8"), notes,
     info requests, visits, product switch, escalation, decision.
   - Fairness note: "Menya does not use gender, religion or ethnicity in scoring." plus a link to the model's
     fairness page (Super Admin side shows details).

### DECISION PANEL (sticky right column)
- Menya says: recommendation, suggested amount, term and instalment ("Advice only — you decide.").
- Decision: Approve · Approve with changes (adjust amount/term/product) · Request info · Decline.
- A reason is required (dropdown + note). If the decision differs from Menya's, "Override reason" is required.
- Above the officer's limit: "Recommend & escalate to Admin".
- Confirm dialog showing the summary, then a toast, a timeline entry and an updated status.
- After a decline: optional "Suggest next steps to the applicant" (e.g. save consistently for 3 more months)
  with a preview of the friendly SMS.

---

## PART C: APPLICATIONS LIST UPDATES (/{type}/applications)
- Tabs: New · In review · Needs info · Escalated · Approved · Declined (+ Portfolio tab for admins).
- Columns: applicant, product, amount, Menya score, recommendation, data confidence, SLA timer, officer,
  status.
- Quick-view Sheet on row click (summary strip + recommendation + "Open full file").

---

## DATA (src/mock/institution/)
- About 25 applications per institution type with full loan-file data: 12 months of cash flow, income sources,
  spending categories, savings dot grid, MoMo stats, past loans, existing debts, flags, documents, notes,
  visits, timeline, benchmarks and Menya recommendation.
- Officers with approval limits, follow-ups, and about 30 portfolio loans with repayment history and
  early-warning signals.
- Include edge cases: low data confidence (3 months only), MoMo-only applicant (no bank history), an
  above-limit amount, a Menya-decline the officer overrides, a seasonal farmer (SACCO).

## RULES
- Consent first: if consent expires while a file is open, lock the financial tabs and show the "consent ended"
  notice.
- Privacy: Loan Officers see only their assigned files and portfolio. Benchmarks are aggregate only. Never show
  raw transactions (charts and summaries only).
- Explainability: every number Menya produces has a one-line plain explanation or a tooltip.
- Menya advises, humans decide: label recommendations as advice; overrides need reasons.
- Tokens only (no hex); amounts in MoneyAmount ("850,000 RWF"); numbers in font-mono tabular; status never shown
  by colour alone; calm, non-judgemental copy.
- Reuse the shared components (StatCard, ChartCard, DataTable, ScoreBadge, ScoreExplainer, ConsentBadge,
  MoneyAmount, Timeline, FormSheet, ConfirmDialog, EmptyState). Create new shared ones only when needed (e.g.
  DecisionPanel, AffordabilityCalculator, DotGrid, SlaTimer) in `src/components/shared/`.
- Responsive: on tablet and mobile the DecisionPanel becomes a sticky bottom bar that opens a Sheet.

## Build order
1. Loan file: header, summary strip, Overview + Cash flow + Behaviour tabs
2. Affordability, Products, Benchmarks, Documents, Activity tabs + DecisionPanel
3. Applications list updates + quick view
4. Officer My work dashboard, approval limits & escalation, notes/requests/visits/follow-ups
5. Portfolio page + early warnings

(Built out of this order on request: My work dashboard and the sidebar came first — see "Build status" above.)
