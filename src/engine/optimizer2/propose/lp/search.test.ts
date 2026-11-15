import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { LP_REFERENCE_POLICIES, lpFidelityPlans } from '../../../__golden/lpFidelityCases';
import { runProjection } from '../../../projection';
import { extractConstants } from './constants';
import { loadHighs, setHighsLoader } from './solve';
import { nodeHighsLoader } from './highsNode';
import { PROPOSE_DEFAULTS, proposeSolve, referenceStart } from './search';

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

function constants(name: string) {
  const plan = lpFidelityPlans()[name];
  const proj = runProjection(plan, { policy: LP_REFERENCE_POLICIES.crude(plan.personA.retirementAge) });
  return { c: extractConstants(plan, proj), proj };
}

describe('proposeSolve', () => {
  it('starts at the reference, never scores below it, and stops within the pass cap', () => {
    const { c, proj } = constants('Z58');
    const r = proposeSolve(highs, c);
    expect(r.startScore).toBeCloseTo(proj.endTaxAdjustedReal, 2);
    expect(r.status).toBe('optimal');
    expect(r.score).toBeGreaterThanOrEqual(r.startScore - 1);
    expect(r.score).toBeGreaterThan(proj.endTaxAdjustedReal + 1_000); // Z58 has room (spike: +$3.2K)
    expect(r.passes.length).toBeGreaterThanOrEqual(1);
    expect(r.passes.length).toBeLessThanOrEqual(PROPOSE_DEFAULTS.maxPasses);
    expect(r.frozenKinds).toEqual(expect.arrayContaining(['aca']));
    expect(r.lp!.value(r.values, 'T_0')).toBeCloseTo(c.T0, 0);
  }, 30_000);

  it('is deterministic and honours an explicit start', () => {
    const { c } = constants('Z58');
    const a = proposeSolve(highs, c);
    const b = proposeSolve(highs, c, { start: referenceStart(highs, c).values });
    expect(b.score).toBe(a.score);
    expect([...b.values]).toEqual([...a.values]);
    expect(b.passes.map((p) => p.score)).toEqual(a.passes.map((p) => p.score));
  }, 30_000);
});
