/** Max Spending model mode (P4.1, spec §5.5): the multiplier column, cash rows and legacy row. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy } from '../../../blendPolicy';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { handPlan, LP_GOLDEN_POLICIES, lpFidelityPlans, lpGoldenPlans, yearlyPolicy } from '../../../__golden/lpFidelityCases';
import { runProjection } from '../../../projection';
import { loadHighs, setHighsLoader, solveLp } from './solve';
import { nodeHighsLoader } from './highsNode';
import { extractConstants } from './constants';
import { buildModel, modelObjective, modelScore, SPEND_REF, V, type ModelOptions } from './model';

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

function solveAt(plan: Plan, policy: BlendPolicy, opts: ModelOptions) {
  const proj = runProjection(plan, { policy });
  const c = extractConstants(plan, proj);
  const { lp } = buildModel(c, opts);
  const r = solveLp(highs, lp.toLpText(), { mipRelGap: opts.fixDecisions ? 0 : 1e-6 });
  const val = (n: string) => lp.value(r.values, n);
  return { proj, c, r, val, m: r.values.size ? val(V.S) / SPEND_REF : NaN };
}

describe('LP Max Spending mode', () => {
  const fixedCases: Array<[string, Plan, BlendPolicy]> = [
    ['Z58', lpFidelityPlans().Z58, LP_GOLDEN_POLICIES.crude(lpFidelityPlans().Z58.personA.retirementAge)],
    ['Z65+r', lpFidelityPlans()['Z65+r'], LP_GOLDEN_POLICIES.mixedConv40k(lpFidelityPlans()['Z65+r'].personA.retirementAge)],
    ['golden B', lpGoldenPlans().B, LP_GOLDEN_POLICIES.crude(lpGoldenPlans().B.personA.retirementAge)],
  ];
  for (const [name, plan, policy] of fixedCases) {
    it(`${name}: decisions fixed at the reference and m = 1 reproduce the engine score; the legacy row binds there`, () => {
      const score = runProjection(plan, { policy }).endTaxAdjustedReal;
      const ok = solveAt(plan, policy, { fixDecisions: true, spend: { mLb: 1, mUb: 1, legacy: score - 1 } });
      expect(ok.r.status).toBe('optimal');
      expect(ok.m).toBeCloseTo(1, 9);
      expect(modelObjective(ok.c, { spend: { mLb: 1, mUb: 1, legacy: 0 } }, ok.val)).toBeCloseTo(1, 9);
      expect(Math.abs(modelScore(ok.c, ok.val) - score) / Math.max(1, Math.abs(score))).toBeLessThanOrEqual(0.0005);
      // Max End mode on the same reference: the same end value.
      const me = solveAt(plan, policy, { fixDecisions: true });
      expect(modelScore(ok.c, ok.val)).toBeCloseTo(modelScore(me.c, me.val), 4);
      // The end value is determined, so a legacy above it is infeasible.
      const over = solveAt(plan, policy, { fixDecisions: true, spend: { mLb: 1, mUb: 1, legacy: score + 100 } });
      expect(over.r.status).toBe('infeasible');
    });
  }

  it('free mode on a hand plan: m above the reference, the legacy row tight, m falls as legacy rises', () => {
    const plan = handPlan({ age: 66, years: 7, ss: 30_000, spend: 60_000, traditional: 600_000, roth: 100_000 });
    const policy = yearlyPolicy(66, [0, 0, 0, 0, 0, 0, 0], [0.3, 0.5, 0.2]);
    const ref = runProjection(plan, { policy });
    expect(ref.ranOut).toBe(false);
    let prevM = Infinity;
    for (const frac of [0.25, 0.5, 0.75]) {
      const legacy = ref.endTaxAdjustedReal * frac;
      const f = solveAt(plan, policy, { spend: { mLb: 0.5, mUb: 10, legacy } });
      expect(f.r.status).toBe('optimal');
      expect(f.m).toBeGreaterThan(1);
      expect(f.m).toBeLessThan(10);
      expect(f.m).toBeLessThan(prevM);
      prevM = f.m;
      // Maximizing spending spends everything above the legacy floor.
      expect(Math.abs(modelScore(f.c, f.val) - legacy)).toBeLessThanOrEqual(1);
    }
  });
});
