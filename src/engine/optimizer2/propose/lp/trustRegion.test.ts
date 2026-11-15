import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { LP_REFERENCE_POLICIES, lpFidelityPlans } from '../../../__golden/lpFidelityCases';
import { runProjection } from '../../../projection';
import { LpBuilder } from './lpText';
import { applyTrustRegion } from './trustRegion';
import { extractConstants } from './constants';
import { buildModel, modelScore } from './model';
import { loadHighs, setHighsLoader, solveLp } from './solve';
import { nodeHighsLoader } from './highsNode';

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

describe('applyTrustRegion', () => {
  it('keeps binaries within `width` regimes of the centre free and fixes the rest', () => {
    const lp = new LpBuilder();
    for (let j = 0; j < 5; j++) lp.addBinary(`irz${j}_3`);
    lp.addBinary('other');
    // centre regime 2 (z0 = z1 = 1): width 1 frees z1 and z2; z0 → 1, z3, z4 → 0.
    const st = applyTrustRegion(lp, (n) => (n === 'irz0_3' || n === 'irz1_3' ? 1 : 0), 1);
    expect(st).toEqual({ free: 2, fixed: 3 });
    const text = lp.toLpText();
    expect(text).toContain(' irz0_3 = 1');
    expect(text).toContain(' irz3_3 = 0');
    expect(text).toMatch(/Binary\n[^\n]*irz1_3[^\n]*irz2_3/);
    expect(lp.numBinaries).toBe(3); // irz1, irz2, other
  });
});

describe('warm start and region on a real model', () => {
  it('starting from the reference solution and searching its region never scores below the reference', () => {
    const plan = lpFidelityPlans()['Z58+r'];
    const proj = runProjection(plan, { policy: LP_REFERENCE_POLICIES.crude(58) });
    const c = extractConstants(plan, proj);
    const ref = buildModel(c, { fixDecisions: true });
    const refSol = solveLp(highs, ref.lp.toLpText(), { mipRelGap: 0 });
    const refScore = modelScore(c, (n) => ref.lp.value(refSol.values, n));
    expect(refScore).toBeCloseTo(proj.endTaxAdjustedReal, 2);

    const { lp } = buildModel(c);
    applyTrustRegion(lp, (n) => refSol.values.get(n) ?? 0, 1);
    const r = solveLp(highs, lp.toLpText(), { timeLimitSec: 5, mipRelGap: 1e-4, start: refSol.values });
    expect(['optimal', 'time-limit']).toContain(r.status);
    expect(modelScore(c, (n) => lp.value(r.values, n))).toBeGreaterThanOrEqual(refScore - 1);
  }, 30_000);
});
