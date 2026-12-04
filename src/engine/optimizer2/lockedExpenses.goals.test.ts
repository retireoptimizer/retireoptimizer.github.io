import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../schemas/plan';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { planP_tightPlan } from '../__golden/plans';
import { optimizeCached } from '../__testutil__/optimizeCached';
import { applyResultToPlan } from '../applyOptimizerResult';
import { runProjection } from '../projection';
import { prepareEngine } from '../optimizeEngine';
import { setHighsLoader } from './propose/lp/solve';
import { nodeHighsLoader } from './propose/lp/highsNode';
import { spendTol } from './goals/spend';

/** Max Spending with a locked expense row (P7.0a), opt tier: both engines hold the row at its amount and
 *  scale the rest, the applied plan reproduces the result, and v2 stays within G2's tolerance of v1. */

pinDate();
afterAll(unpinDate);
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  await prepareEngine({ engine: 'v2' });
});

const GIFTS = 19_000;
const plan = (): Plan => {
  const p = planP_tightPlan();
  const core = p.expenseStreams[0];
  return { ...p, expenseStreams: [...p.expenseStreams, { ...core, id: 'gifts', description: 'Gifts', annualAmount: GIFTS, fixedAmount: true }] };
};
const run = (engine: 'v1' | 'v2') => optimizeCached(plan(), 'max-sustainable-spending', { engine, useNelderMead: true, thorough: true });

describe('Max Spending with a locked row', { timeout: 600_000 }, () => {
  for (const engine of ['v1', 'v2'] as const) {
    it(`${engine}: the locked row keeps its amount; the applied plan reproduces the result`, () => {
      const r = run(engine);
      expect(r.ranOut).toBe(false);
      const applied = applyResultToPlan(plan(), r);
      const gifts = applied.expenseStreams.find((e) => e.id === 'gifts')!;
      expect(gifts.annualAmount).toBe(GIFTS);
      expect(applied.expenseStreams.reduce((s, e) => s + e.annualAmount, 0)).toBeCloseTo(r.recommendedAnnualSpend!, 4);
      expect(runProjection(applied).endTaxAdjustedReal).toBeCloseTo(r.projection.endTaxAdjustedReal, 4);
    });
  }

  it('v2 ≥ v1 − tolerance (G2 like-for-like)', () => {
    const v1 = run('v1').recommendedAnnualSpend!, v2 = run('v2').recommendedAnnualSpend!;
    expect(v2).toBeGreaterThanOrEqual(v1 - spendTol(v1));
  });
});
