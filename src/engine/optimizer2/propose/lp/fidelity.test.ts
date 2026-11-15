/** Spec §8 fidelity on zeroReturnSingle (P2.2), decisions fixed to engine-realized draws. */
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { LP_GOLDEN_POLICIES, LP_REFERENCE_POLICIES, lpFidelityPlans, lpGoldenPlans } from '../../../__golden/lpFidelityCases';
import { runProjection } from '../../../projection';
import { loadHighs, setHighsLoader, solveLp } from './solve';
import { extractConstants } from './constants';
import { buildModel, V } from './model';
import { nodeHighsLoader } from './highsNode';
import { fidelity } from './fidelity';

pinDate(); // at load: fixtures derive ages from the current year
afterAll(unpinDate);

let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

const plans = lpFidelityPlans();

describe('LP fidelity — zeroReturnSingle (spec §8)', () => {
  for (const [pn, plan] of Object.entries(plans)) {
    for (const [qn, pol] of Object.entries(LP_REFERENCE_POLICIES)) {
      it(`${pn} · ${qn}`, () => {
        const policy = pol(plan.personA.retirementAge);
        expect(runProjection(plan, { policy }).ranOut).toBe(false);
        const f = fidelity(highs, plan, policy);
        expect(f.status).toBe('optimal');
        expect(f.worst.taxErr).toBeLessThanOrEqual(10);
        expect(f.worst.balErr).toBeLessThanOrEqual(10);
        expect(f.scoreRelErr).toBeLessThanOrEqual(0.0005);
        expect(f.pass).toBe(true);
      });
    }
  }

  for (const [pn, plan] of Object.entries(lpGoldenPlans())) {
    for (const [qn, pol] of Object.entries(LP_GOLDEN_POLICIES)) {
      it(`golden ${pn} · ${qn}`, () => {
        const policy = pol(plan.personA.retirementAge);
        const f = fidelity(highs, plan, policy);
        expect(f.status).toBe('optimal');
        expect(f.pass).toBe(true);
        // Run-outs: the year's unfunded cash (fixed from the engine) equals its shortfall, or is sub-dollar drift.
        for (const y of f.years) expect(Math.abs(y.shortfall[1] - y.shortfall[0])).toBeLessThanOrEqual(1 + 1e-6);
      });
    }
  }

  it('records which quantities were frozen from the reference', () => {
    const plan = plans['Z58'];
    const f = fidelity(highs, plan, LP_REFERENCE_POLICIES.crude(58));
    expect([...f.frozenKinds].sort()).toEqual(['aca', 'niit', 'seniorBonus']);
  });

  it('is sensitive: a $500 error in one year shows up as a $500 balance mismatch', () => {
    const plan = plans['Z58'];
    const policy = LP_REFERENCE_POLICIES.crude(58);
    const proj = runProjection(plan, { policy });
    const c = extractConstants(plan, proj);
    c.years[10].spend -= 500; // the model now under-spends by $500, which the surplus sweep moves to taxable
    const { lp } = buildModel(c, { fixDecisions: true });
    const sol = solveLp(highs, lp.toLpText());
    expect(sol.status).toBe('optimal');
    expect(lp.value(sol.values, V.T(11)) - proj.rows[10].endTaxable).toBeCloseTo(500, 3);
  });
});
