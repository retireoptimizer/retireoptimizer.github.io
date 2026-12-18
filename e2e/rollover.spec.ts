import { test, expect, type Page } from '@playwright/test';
import { PLAN_STORE_KEY } from '../src/store/planStoreVersion';
import type { SavedPlan } from '../src/schemas/savedPlan';
import { optimizedPlanA, seedPlan } from './fixtures';

/**
 * Tax-year rollover (2027 law-year plan, P6.2). A plan optimized and saved under 2026 law, opened
 * with `?asOf=2027` (the QA override that every realm, main thread and workers, reads at boot):
 * the year labels, the IRMAA caption, the stale banner with the year reason, the balances notice,
 * Re-optimize clearing the banner, and a Monte Carlo run with no AsOfMismatch.
 */
const OPTIMIZE_TIMEOUT = 60_000;

test.beforeAll(() => {
  test.setTimeout(180_000);
  optimizedPlanA();
});

/** planA optimized and saved under 2026: result and balances explicitly from 2026, whatever today is. */
function saved2026(): SavedPlan {
  const p = optimizedPlanA();
  return { ...p, balancesAsOfYear: 2026, strategy: { ...p.strategy, result: { ...p.strategy.result!, asOfYear: 2026 } } };
}

const at2027 = (route: string) => `/?asOf=2027#/${route}`;
const yearStale = (page: Page) => page.getByText('Optimized for 2026.', { exact: false });
const dashboardYearStale = (page: Page) => page.getByText('Optimized for 2026. Re-optimize for 2027 tax law and ages.');

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && /AsOfMismatch|new tax year/i.test(m.text())) errors.push(m.text()); });
  return errors;
}

test('?asOf=2027 shows 2027 labels, the IRMAA caption, the year-stale banner and the balances notice', async ({ page }) => {
  const errors = collectErrors(page);
  await seedPlan(page, saved2026());

  await page.goto(at2027('inputs'));
  await expect(page.getByText('balances as of Jan 1, 2027')).toBeVisible();
  await expect(page.getByTestId('balances-notice')).toContainText('Your balances are from Jan 1, 2026. Update them to Jan 1, 2027.');

  await page.goto(at2027('dashboard'));
  await expect(page.getByText('Plan Summary', { exact: true })).toBeVisible();
  await expect(dashboardYearStale(page)).toBeVisible();
  await expect(page.getByTestId('balances-notice')).toBeVisible();

  for (const route of ['projections', 'montecarlo']) {
    await page.goto(at2027(route));
    await expect(yearStale(page).first(), route).toBeVisible();
    await expect(page.getByText('Re-optimize for 2027 tax law and ages.', { exact: false }).first(), route).toBeVisible();
  }

  await page.goto(at2027('taxes'));
  await expect(yearStale(page).first()).toBeVisible();
  await page.getByRole('tab', { name: 'IRMAA' }).click();
  // Published 2027 tiers: the caption names 2027 and carries no "est.".
  await expect(page.getByText('(2027 ceilings grown with inflation)', { exact: false })).toBeVisible();

  expect(errors).toEqual([]);
});

test('"Balances are current" clears the notice and records 2027', async ({ page }) => {
  await seedPlan(page, saved2026());
  await page.goto(at2027('inputs'));
  const notice = page.getByTestId('balances-notice');
  await expect(notice).toBeVisible();
  await notice.getByRole('button', { name: 'Balances are current' }).click();
  await expect(notice).toHaveCount(0);
  const raw = await page.evaluate((key) => localStorage.getItem(key), PLAN_STORE_KEY);
  expect((JSON.parse(raw!).state.plan as SavedPlan).balancesAsOfYear).toBe(2027);
});

test('Re-optimize under 2027 clears the year banner and stamps the result 2027; Monte Carlo runs', async ({ page }) => {
  const errors = collectErrors(page);
  await seedPlan(page, saved2026());
  await page.goto(at2027('dashboard'));
  await expect(page.getByText('Plan Summary', { exact: true })).toBeVisible();
  await expect(dashboardYearStale(page)).toBeVisible();

  await page.getByRole('button', { name: /^↗ Re-optimize/ }).click();
  await expect(dashboardYearStale(page)).toHaveCount(0, { timeout: OPTIMIZE_TIMEOUT });
  const raw = await page.evaluate((key) => localStorage.getItem(key), PLAN_STORE_KEY);
  expect((JSON.parse(raw!).state.plan as SavedPlan).strategy.result?.asOfYear).toBe(2027);

  await page.goto(at2027('projections'));
  await expect(page.locator('tbody tr').first()).toBeVisible();
  await expect(yearStale(page)).toHaveCount(0);

  await page.goto(at2027('montecarlo'));
  await page.locator('input[type=number][step="50"]').fill('200');
  await page.getByRole('button', { name: /Run Simulation/ }).click();
  await expect(page.getByRole('button', { name: /Run Simulation/ })).toBeEnabled({ timeout: 30_000 });
  await expect(page.getByText(/Robust|Healthy|Watch|Strained|Fragile|At risk/).first()).toBeVisible();
  expect(errors).toEqual([]);
});
