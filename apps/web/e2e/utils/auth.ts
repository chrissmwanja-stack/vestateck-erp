import { Page, expect } from '@playwright/test';

/**
 * Seeded @test.local accounts from supabase/seed.sql. The seed sets random,
 * unusable passwords, so the shared login password comes from the
 * E2E_DEFAULT_PASSWORD env var (set on the local stack by
 * scripts/set-local-test-password), optionally overridden per-account via
 * E2E_PASSWORD_<KEY>.
 *
 * None of these are MFA-enrolled in the seed data, so the login helper
 * assumes the plain password → app flow and does not handle the TOTP
 * challenge screen. If a target account has MFA turned on, log in with a
 * non-MFA account instead of extending this helper to punch through 2FA.
 */
export const TEST_ACCOUNTS = {
  costControlEngineer: { email: 'cce@test.local', role: 'Cost Control Engineer' },
  costControlManager: { email: 'cost.control@test.local', role: 'Cost Control Manager' },
  procurementOfferEntry: { email: 'procurement.offer@test.local', role: 'Procurement/Logistics Expert' },
  procurementChief: { email: 'procurement@test.local', role: 'Procurement & Logistics Chief' },
  finance: { email: 'finance@test.local', role: 'Finance Officer' },
  hr: { email: 'hr@test.local', role: 'HR Manager' },
  projectManager: { email: 'pm@test.local', role: 'Project Manager' },
  // High-threshold approval chain (seed.sql section 3: gm@test.local is
  // assigned to the Deputy General Manager stage, pm@test.local above to
  // the Project Manager stage that sits before it).
  generalManager: { email: 'gm@test.local', role: 'Deputy General Manager' },
  // Seeded in seed.sql section 4 with a staff_roles row for module 'bd'
  // plus a client and a pending_approval proposal for the approvals spec.
  bdOfficer: { email: 'bd@test.local', role: 'Business Development Officer' },
  // Seeded in seed.sql section 5: is_company_admin = true with NO module
  // role and NO finance row (the persona the departments/organizations
  // ownership rules are written for).
  companyAdmin: { email: 'company.admin@test.local', role: 'Company Administrator' },
  // Pearl Risk Brokers (UAT tenant, seed.sql section 6). The three finance users
  // are separate people on purpose: maker, checker, and an independent bank
  // reconciler. Insurance staff cannot post cash; finance cannot approve policies.
  insAdmin: { email: 'ins.admin@test.local', role: 'Insurance Administrator' },
  insManager: { email: 'ins.manager@test.local', role: 'Placement Manager' },
  finMaker: { email: 'fin.maker@test.local', role: 'Accountant' },
  finChecker: { email: 'fin.checker@test.local', role: 'Financial Controller' },
  // Hybrid accounts: insurance managers AND finance-team members (seed.sql
  // section 6). They exist so flows that cross both authorities can be driven
  // honestly -- e.g. an insurance manager proposes, and the same person cannot
  // approve their own proposal because the server refuses self-approval.
  insFinMaker: { email: 'ins.fin.maker@test.local', role: 'Placement Manager (hybrid)' },
  insFinChecker: { email: 'ins.fin.checker@test.local', role: 'Placement Manager (hybrid)' },
} as const;

export type TestAccountKey = keyof typeof TEST_ACCOUNTS;

/** Shared login password for the seeded accounts; never committed. */
export function defaultPassword(): string {
  const value = process.env.E2E_DEFAULT_PASSWORD;
  if (!value) {
    throw new Error(
      'E2E_DEFAULT_PASSWORD is not set. Run scripts/set-local-test-password (.ps1 or .sh) ' +
        'against the local stack and export the same value. See e2e/README.md.'
    );
  }
  return value;
}

function passwordFor(key: TestAccountKey): string {
  const envOverride = process.env[`E2E_PASSWORD_${key.toUpperCase()}`];
  return envOverride ?? defaultPassword();
}

/** Logs in as a seeded test account and waits for the app shell to load. */
export async function loginAs(page: Page, key: TestAccountKey) {
  const account = TEST_ACCOUNTS[key];
  const password = page.getByLabel('Password', { exact: true });
  const signOut = page.getByRole('button', { name: 'Sign out' });

  await page.goto('/login');

  // LoginPage forwards straight into the app when a session is still in
  // storage (it checks getSession on mount). If a previous user's session
  // survived the reload, the form is replaced mid-fill and the test would
  // otherwise sit on a Password field that never comes back until the whole
  // test times out. Detect that state, sign out, and carry on.
  // .first(): while a surviving session is being redirected, the login form and the
  // app shell's Sign out button can both be on screen for a moment, and a bare .or()
  // locator then fails strict mode instead of falling through to the sign-out branch.
  await expect(password.or(signOut).first()).toBeVisible({ timeout: 15_000 });
  if (await signOut.isVisible()) {
    await signOut.click();
    await expect(page.getByLabel('Email')).toBeVisible({ timeout: 10_000 });
    await page.goto('/login');
  }

  await page.getByLabel('Email').fill(account.email, { timeout: 15_000 });
  await password.fill(passwordFor(key), { timeout: 15_000 });
  await page.getByRole('button', { name: 'Sign in' }).click();

  // Post-login redirect target varies by role's default route, so just
  // wait for the login form to disappear and the top-bar sign-out control
  // (present on every authenticated route) to appear.
  await expect(signOut).toBeVisible({ timeout: 15_000 });
}

/** Signs out and waits for the login form to come back. */
export async function logout(page: Page) {
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByLabel('Email')).toBeVisible({ timeout: 10_000 });
  // Make sure the persisted Supabase session is really gone before anything
  // reloads the page; otherwise the next /login load can bounce into the app.
  await page.waitForFunction(
    () => !Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token')),
    undefined,
    { timeout: 10_000 },
  );
}
