import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../schemas/plan';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { zeroReturnSingle } from '../__golden/zeroReturnSingle';
import { optimizeCached } from '../__testutil__/optimizeCached';
import { contractFailures } from '../__scorecard__/metrics';
import { applyResultToPlan } from '../applyOptimizerResult';
import { runProjection } from '../projection';
import type { OptimizeResult } from '../optimizer';
import { prepareEngine } from '../optimizeEngine';
import { setHighsLoader } from './propose/lp/solve';
import { nodeHighsLoader } from './propose/lp/highsNode';

/** v2 honours the plan's pre-59½ option in every goal (P7.0 step 3), opt tier. Z58: a single retiree
 *  at 58 whose unconstrained optimum draws pre-tax before 59½. */

pinDate();
afterAll(unpinDate);
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  await prepareEngine({ engine: 'v2' });
});

const avoid: Plan = zeroReturnSingle(58);
const allow: Plan = { ...avoid, allowEarlyWithdrawals: true };
const v2 = (plan: Plan, goal: Parameters<typeof optimizeCached>[1]) => optimizeCached(plan, goal, { engine: 'v2' });
const penalty = (r: OptimizeResult) => r.projection.rows.reduce((s, x) => s + x.earlyWdPenalty, 0);

describe('pre-59½ option across goals (v2)', { timeout: 600_000 }, () => {
  for (const goal of ['max-end-balance', 'max-sustainable-spending', 'min-retirement-age'] as const) {
    // No round-trip either: Max Spending once funded the locked year at 58 from Roth while converting (P7.0 step 5).
    it(`${goal}: avoid pays no penalty in any row and keeps the contract; the shipped plan reproduces it`, () => {
      const r = v2(avoid, goal);
      expect(r.ranOut).toBe(false);
      for (const x of r.projection.rows) expect(x.earlyWdPenalty).toBe(0);
      expect(contractFailures(avoid, r)).not.toContain('pre-59-pre-tax');
      expect(contractFailures(avoid, r)).not.toContain('round-trip-conversion');
      expect(runProjection(applyResultToPlan(avoid, r)).endTaxAdjustedReal).toBeCloseTo(r.projection.endTaxAdjustedReal, 4);
    });
  }

  // Allow may pay the penalty (it is in the score); on Z58 the optimum does not need to.
  it('max-end-balance: allow ends at least as high as avoid', () => {
    const a = v2(avoid, 'max-end-balance'), b = v2(allow, 'max-end-balance');
    expect(penalty(a)).toBe(0);
    expect(b.metric).toBeGreaterThanOrEqual(a.metric - 1);
    expect(contractFailures(allow, b)).not.toContain('pre-59-pre-tax');
  });

  it('max-sustainable-spending: allow spends at least as much as avoid, up to the search tolerance', () => {
    const a = v2(avoid, 'max-sustainable-spending'), b = v2(allow, 'max-sustainable-spending');
    const tol = Math.max(500, 0.0025 * a.recommendedAnnualSpend!);
    expect(b.recommendedAnnualSpend!).toBeGreaterThanOrEqual(a.recommendedAnnualSpend! - tol);
  });

  it('min-retirement-age: allow retires no later than avoid', () => {
    const a = v2(avoid, 'min-retirement-age'), b = v2(allow, 'min-retirement-age');
    expect(b.solvedRetirementAge!).toBeLessThanOrEqual(a.solvedRetirementAge!);
  });
});
