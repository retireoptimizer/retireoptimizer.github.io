/** Earliest Retire pre-tax lock in the model (P4.2): wTr = 0 in decision years before the lock age. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { handPlan, yearlyPolicy } from '../../../__golden/lpFidelityCases';
import { runProjection } from '../../../projection';
import { loadHighs, setHighsLoader, solveLp } from './solve';
import { nodeHighsLoader } from './highsNode';
import { extractConstants } from './constants';
import { buildModel, modelScore, V } from './model';

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

describe('LP pre-tax lock', () => {
  // Retired at 56 with pre-tax money only beyond a small Roth. The model prices the 10% penalty before 59½
  // (P7.0), so the free model draws pre-tax at the penalty-free ages 59–60 and a lock at 61 binds there.
  const plan = handPlan({ age: 56, years: 6, ss: 0, spend: 60_000, taxable: 50_000, traditional: 600_000, roth: 150_000 });
  const policy = yearlyPolicy(56, [0, 0, 0, 0, 0, 0], [0, 1, 0]);
  const proj = runProjection(plan, { policy });
  const c = extractConstants(plan, proj);

  it('no pre-tax draw before the lock age, pre-tax allowed after it, and a lower optimum than free', () => {
    const solveAt = (lockAge?: number) => {
      const { lp } = buildModel(c, lockAge != null ? { lockAge } : {});
      const r = solveLp(highs, lp.toLpText(), { mipRelGap: 1e-6 });
      return { r, val: (n: string) => lp.value(r.values, n) };
    };
    const free = solveAt();
    const LOCK = 61;
    const locked = solveAt(LOCK);
    expect(free.r.status).toBe('optimal');
    expect(locked.r.status).toBe('optimal');
    expect(c.years.some((y, t) => y.ageA < LOCK && free.val(V.wTr(t)) > 1)).toBe(true);
    c.years.forEach((y, t) => { if (y.ageA < LOCK) expect(locked.val(V.wTr(t))).toBe(0); });
    expect(c.years.some((y, t) => y.ageA >= LOCK && locked.val(V.wTr(t)) > 1)).toBe(true);
    expect(modelScore(c, locked.val)).toBeLessThanOrEqual(modelScore(c, free.val) + 1e-6);
  });

  it('a lock with no decision year before it leaves the LP text unchanged', () => {
    expect(buildModel(c, { lockAge: 56 }).lp.toLpText()).toBe(buildModel(c).lp.toLpText());
  });
});
