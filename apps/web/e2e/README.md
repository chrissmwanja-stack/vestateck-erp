# E2E smoke tests

Playwright tests covering the money-flow paths and approval branches, run
against a real Supabase backend (no mocking):

- **Procurement happy path** (request → offer entry → PO).
- **Procurement threshold branch** — a winning offer *above* the seeded
  5,000,000 threshold must route Project Manager → Deputy General Manager
  → Finance before a PO appears; checks Finance sees nothing early.
- **Finance** (supplier invoice → cash/bank settlement).
- **Bank adjustments (D4e)** (`bank-adjustments.spec.ts`) — three serial tests with
  two real finance users (`fin.maker@test.local`, `fin.checker@test.local`): the
  maker proposes an adjustment against an unmatched statement line, the maker's
  own Approve is disabled, a *different* user approves, and the register shows it
  posted and not self-approved; a rejected proposal is reworked as a linked
  adjustment; and the unusual-account report flags a posting outside the usual
  accounts. It uses the seeded PEARL-OPERATING statement lines `D4E-CHARGE-1` and
  `D4E-INTEREST-1` and the seeded accounts 5000 General Expense and 4100 Brokerage
  Fees & Other Income. It consumes both lines, so a rerun on the same database
  needs `supabase db reset`.
- **Payroll disbursement** (run → approval → disbursement).
- **Payroll approval: reject** (run → submit → approver rejects with a
  reason → HR sees the rejection and the reason).
- **BD proposal approvals** — approves the seeded pending proposal
  (seed.sql section 4); safe to rerun (see the spec header for the
  pending-vs-already-approved branch).
- **Insurance money flow** (`insurance-cash-commission.spec.ts`) — seeded draft
  policy 4 (Ruth Namukasa): submitted by the manager, approved by a *different*
  admin, bound; a finance maker prepares the premium receipt and a checker posts
  it (the maker is never offered Approve on their own request); the checker then
  prepares the insurer remittance and the maker posts it; paying the insurer in
  full earns the commission, which an insurance manager transfers to the
  operating account. Amounts come from the dialog's "Current limit", not
  hard-coded. Four serial tests that depend on each other. It consumes its
  policy, so a second run on the same database needs `supabase db reset`.
- **Insurance endorsement settlement** (`insurance-endorsement-settlement.spec.ts`)
  — the P2 flow on the two bound Pearl policies: the newest-first ordering guard
  (post Endorsement 1 and 2, cancel 1 is refused, cancel 2, then cancel 1) and the
  settlement refusal: post an endorsement, settle the insurer payable through the
  app, attempt cancel (E4 refuses, naming the settlement), void the settlement
  through the app, then cancel. It consumes both policies' endorsements and leaves
  them cancelled, so a rerun on the same database needs `supabase db reset`.
- **Insurance claim payment** (`insurance-claim-payment.spec.ts`) — the seeded claim
  (insurer reference SAV-CLM-0001; its claim number is generated), paid through the brokerage: an admin sets insurer SAV to
  "Brokerage pays the client"; the registrant starts assessment but is not
  offered Approve and a different admin approves; the receivable is recognised
  with the insurer's written reference; "Pay client" stays disabled until money
  is held, and the dialog refuses to pay out more than has been received; part
  and then the rest is received and paid, the claim settles by itself, and is
  closed. Note claims have no separate finance maker-checker: the segregation
  control is on approval. Four serial tests; it consumes the claim, so a rerun
  on the same database needs `supabase db reset`.
- **Company Admin: departments and organizations** — the company admin
  creates/edits/deletes through the UI; HR and finance are stopped at the
  route guard; and direct API writes with a non-admin's own JWT are
  refused by RLS (finance keeps read access to organizations). Cleans up
  after itself, so it is safe to rerun.
- **Company Admin: members and invitations** — the company admin edits a
  member's module access through the UI (restored afterwards), validates the
  invite form, and lists/revokes a pending invitation; HR (a module admin who
  is not a company admin) and finance are stopped at the route guards and
  refused by the database (`set_member_access`, `revoke_invitation`, and
  direct invitation reads/inserts). Sending an invite through the
  `invite-user` edge function is not covered — the CI stack does not serve
  edge functions. Revoked invitation rows remain after a run (invitations
  have no DELETE policy by design).

These are separate from the Vitest component-test suite (`npm test`) and
run in their own CI workflow (`.github/workflows/e2e.yml`, on every
push/PR to `main`) — see that file's header for why it's separate from
`foundation-checks.yml`. Run them locally with the steps below to debug a
failure or write a new spec.

## One-time setup

```bash
cd apps/web
npm install
npx playwright install --with-deps chromium
```

## What they need to run

1. **Your own local `supabase start` stack, seeded via `supabase db reset`.**
   Do **not** point these at a live/linked project — `supabase/seed.sql`
   has a hard warning against ever being applied there (the seeded
   password is public in this repo).

   ```bash
   supabase start        # boots the local stack if not already running
   supabase status        # copy the API URL and anon key it prints
   supabase db reset      # (re)applies migrations + seed.sql locally
   ```

   Then, in `apps/web/`, copy `.env.e2e.example` to `.env.e2e` and paste
   in those values. `playwright.config.ts` loads `.env.e2e` and passes it
   to the `npm run dev` server it boots for the test run — it does **not**
   touch `apps/web/.env`, so your normal day-to-day dev setup (which may
   point at a live project) is untouched.

   If you already have a `npm run dev` running on :5173 from earlier,
   **stop it first** — Playwright will otherwise reuse that already-running
   instance (started with whatever `.env` said at the time) instead of
   booting a fresh one with `.env.e2e` applied.
2. **Seeded @test.local accounts**, which have **no committed password**. Run
   `scripts/set-local-test-password.ps1` (or `.sh`), then export the same value as
   `E2E_DEFAULT_PASSWORD` (per-account overrides: see `e2e/utils/auth.ts`):
   `cce@test.local`, `cost.control@test.local`,
   `procurement.offer@test.local`, `procurement@test.local`,
   `finance@test.local`, `hr@test.local`, `pm@test.local`,
   `gm@test.local` (Deputy GM — high-threshold branch terminal stage),
   `bd@test.local` (BD officer with a seeded pending proposal),
   `company.admin@test.local` (company admin with no module role and no
   finance row — seed.sql section 5), and for the insurance specs the Pearl Risk
   Brokers UAT users from seed.sql section 6: `ins.manager@test.local`,
   `ins.admin@test.local`, `fin.maker@test.local` and `fin.checker@test.local`,
   plus the hybrid `ins.fin.maker@test.local` / `ins.fin.checker@test.local`
   (insurance managers who are also Finance team members) which the endorsements-
   settlement spec uses for prepare/approve/settle/cancel — the insurance page is
   insurance-gated and the money actions additionally require Finance membership.
3. **`pm@test.local` is seeded as a payroll approver** directly in
   `supabase/seed.sql` (payroll approval rights are a separate grant
   from job title/`approval_assignments`, via `/hr/admin/payroll-approvers`
   normally). No manual step needed as long as seed.sql has been applied.
4. None of the seeded accounts have MFA enabled. If you've since enrolled
   one of them in TOTP, the login helper doesn't handle the challenge
   screen — use a non-MFA account or extend `loginAs()`.

## Running

```bash
# against your local dev server (starts `npm run dev` automatically)
npm run test:e2e

# against an already-running instance (e.g. a deployed preview)
E2E_BASE_URL=https://your-preview-url npm run test:e2e

# interactive UI mode, useful while writing/debugging a spec
npm run test:e2e:ui
```

Traces, screenshots, and video are captured only on failure
(`playwright-report/`, `test-results/` — gitignored).

## Not covered yet

- **Insurance Brokerage** has three specs: `insurance-import.spec.ts` (in-force import), `insurance-cash-commission.spec.ts` (bind → receipt → remittance → commission) and `insurance-claim-payment.spec.ts` (claim paid through the brokerage). Still not covered: the insurer-pays-direct claim mode, voiding a payment, repudiation, cancellation, endorsements, independent bank reconciliation by the third finance user, and rejecting a cash request. Also uncovered, added 20 November 2026: statutory charges, commission recognition modes, agent commission payment and endorsement cancellation. Each gap is tracked against its PR in `docs/insurance-brokerage/INSURANCE_ACCEPTANCE_PLAN.md` section 4. Document generation cannot be covered while the CI stack does not serve edge functions.

## Notes on how these are written

- Tests correlate a request/invoice/run across screens by a **unique
  marker string** (timestamped description, invoice number, or period)
  rather than a database id, since the UI itself doesn't surface ids on
  approval queues — matching what a human doing the same smoke check
  would actually see.
- Dropdowns that depend on environment-specific seed data (cost centers,
  vendor accounts, organizations) select **whichever option comes up
  first** rather than a hardcoded name, so the specs aren't coupled to
  one tenant's specific seed rows.
- The payroll spec derives its period from the current date, so reruns in
  a new calendar month won't collide with a prior run. Reruns *within*
  the same month will hit whatever duplicate-period validation the
  backend applies — clear out the prior test run first, or run it once
  per month.
- **MUI Autocompletes: locate by role, not by label.** `getByLabel('X')` on an
  Autocomplete matches the input and, once the popup is open, also its
  `<ul role="listbox">`, which is `aria-labelledby` the same label. A `fill()`
  after a `click()` then fails Playwright's strict mode ("resolved to 2
  elements"). Use `getByRole('combobox', { name: 'X' })` and pick the result with
  `getByRole('option', ...)`.
- **Switching users inside one test: sign out and wait for `/login`.** If the
  previous session is still live, `/login` redirects back into the app while the
  form is being filled, and the field "was detached from the DOM".
  `logout()` in `utils/auth.ts` only waits for the Email field to appear;
  `bank-adjustments.spec.ts` uses `signOutIfSignedIn()`, which also waits for
  the `/login` URL and the Sign in button (`insurance-import.spec.ts` has its
  own wait for the same reason).
- **"Unmatched" screens do not show matched rows.** After an action that matches
  a statement line, assert the row is *gone* (`toHaveCount(0)`), and first wait
  for a row that must still be there, so the check cannot pass before the table
  has loaded. Asserting that the row says "matched" waits for a row that never
  comes.
- **Build locators from free text with an escaped RegExp.** Reasons and
  descriptions contain characters such as `(`, which `new RegExp(text)` turns
  into a capture group. Use the `literal()` helper in `bank-adjustments.spec.ts`,
  or pass a plain string (Playwright matches strings as a case-insensitive
  substring).
- `fullyParallel: false` / `workers: 1` in `playwright.config.ts` is
  deliberate: each spec is a single multi-role workflow moving one
  record through several approval stages, not independent parallelizable
  cases.