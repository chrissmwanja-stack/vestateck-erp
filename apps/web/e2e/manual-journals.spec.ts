import { test, expect, type Page } from '@playwright/test';
import { loginAs, logout, type TestAccountKey } from './utils/auth';

// Local seeded stack only (the existing E2E workflow supplies disposable accounts).
// No service-role calls, SQL setup, bypassed approvals or table writes from this spec.
const path = '/financial-management/manual-journals';
async function as(page: Page, actor: TestAccountKey) {
  // Switching actors: end the previous session first (as the other multi-user specs do),
  // so /login never races a surviving session.
  if (await page.getByRole('button', { name: 'Sign out' }).isVisible()) await logout(page);
  await loginAs(page, actor);
  await page.goto(path);
  await expect(page.getByRole('heading', { name: 'Manual journals', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Refresh', exact: true })).toBeEnabled();
}
async function confirm(page: Page, label: string, note?: string) {
  await page.getByRole('button', { name: label, exact: true }).click();
  const dialog = page.getByRole('dialog');
  if (note) await dialog.getByLabel('Decision / action note').fill(note);
  await dialog.getByRole('button', { name: 'Confirm action' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('Action completed.', { exact: false })).toBeVisible();
}
async function create(page: Page, reference: string) {
  await page.getByRole('button', { name: 'New journal', exact: true }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Purpose', { exact: true }).fill('Accrue synthetic acceptance expense');
  await d.getByLabel('Supporting reference').fill(reference);
  // Choose distinct active non-control accounts from the real seeded chart.
  for (let i = 1; i <= 2; i++) {
    await d.getByLabel(`Account ${i}`, { exact: true }).click();
    const options = page.getByRole('option').filter({ hasNotText: /Choose account|\(control\)|\(inactive\)/ });
    await expect(options.nth(i - 1)).toBeVisible();
    await options.nth(i - 1).click();
  }
  await d.getByLabel('Debit 1', { exact: true }).fill('123.45');
  await d.getByLabel('Credit 2', { exact: true }).fill('123.45');
  await d.getByRole('button', { name: 'Save draft', exact: true }).click();
  await expect(d).toBeHidden();
  await expect(page.getByRole('heading', { name: `Journal detail: ${reference}`, exact: true })).toBeVisible();
}
async function open(page: Page, reference: string) {
  await page.getByRole('button', { name: `Open ${reference}`, exact: true }).click();
  await expect(page.getByRole('heading', { name: `Journal detail: ${reference}`, exact: true })).toBeVisible();
}

test('manual journal: independent rejection, corrected round and final posting through governed UI', async ({ page }) => {
  test.setTimeout(180_000);
  const reference = `E2E-MJ-${Date.now()}`;
  await as(page, 'finMaker');
  await create(page, reference);
  await confirm(page, 'Submit for approval');
  await expect(page.getByRole('button', { name: 'Approve current level', exact: true })).toHaveCount(0);
  await as(page, 'finChecker');
  await open(page, reference);
  await confirm(page, 'Reject journal', 'Correct the accrual amount before posting');
  await expect(page.getByText('rejected', { exact: true }).last()).toBeVisible();

  await as(page, 'finMaker');
  await open(page, reference);
  await confirm(page, 'Reopen for correction', 'Recalculate the synthetic accrual');
  await page.getByRole('button', { name: 'Correct draft', exact: true }).click();
  const d = page.getByRole('dialog');
  await d.getByLabel('Correction reason').fill('Correct amount to 234.56');
  await d.getByLabel('Debit 1', { exact: true }).fill('234.56');
  await d.getByLabel('Credit 2', { exact: true }).fill('234.56');
  await d.getByRole('button', { name: 'Save draft', exact: true }).click();
  await expect(d).toBeHidden();
  await confirm(page, 'Submit for approval');
  await expect(page.getByText(/Round 2; UGX 234.56/)).toBeVisible();

  await as(page, 'finChecker');
  await open(page, reference);
  await confirm(page, 'Approve current level', 'Reviewed corrected synthetic accrual');
  await expect(page.getByText(/Ledger entry:/)).toBeVisible();
  await expect(page.getByText(/Round 1, level 1: rejected/)).toBeVisible();
  await expect(page.getByText(/Round 2, level 1: approved/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Correct draft', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Approve current level', exact: true })).toHaveCount(0);
});

test('manual journal: maker withdrawal stays unposted', async ({ page }) => {
  test.setTimeout(90_000);
  await as(page, 'finMaker');
  await create(page, `E2E-MJ-WITHDRAW-${Date.now()}`);
  await confirm(page, 'Withdraw journal', 'Cancel synthetic accrual request');
  await expect(page.getByText('withdrawn', { exact: true }).last()).toBeVisible();
  await expect(page.getByText(/Ledger entry:/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Submit for approval', exact: true })).toHaveCount(0);
});
