import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { optimizeCached } from './__testutil__/optimizeCached';
import { engineTimeout } from './__testutil__/testEngine';
import { sampleSaved } from './__testutil__/savedPlans';
import { planF_allTradCouple } from './__golden/plans';
import { runProjection } from './projection';
import { applyResultToPlan } from './applyOptimizerResult';
import { applyResult, resultStatus, staleReason } from './strategy/savedPlan';
import { lawFor, y2026 } from './law';
import { canonicalCeiling } from './law/ceiling';
import { asOfYear } from './asOf';
import { unpinDate } from './__regression__/snapshotUtil';

/** Optimizer under the 2027 clock (2027 law-year plan, P5.3; covers what F10 pinned away): planF
 *  optimizes on 2027 law, the applied result is stamped `asOfYear: 2027` and fresh, every ceiling it
 *  writes is a canonical 2026 bracket top (D4), and the applied plan re-projects to the result. */
beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2027-06-15T12:00:00Z'));
});
afterAll(() => unpinDate());

/** Every number under a key ending in "eiling" (bracketCeiling, withdrawalBracketCeiling, …). */
function ceilings(x: unknown, out: number[] = []): number[] {
  if (Array.isArray(x)) x.forEach((v) => ceilings(v, out));
  else if (x && typeof x === 'object') {
    for (const [k, v] of Object.entries(x)) {
      if (/eiling$/.test(k) && typeof v === 'number') out.push(v);
      else ceilings(v, out);
    }
  }
  return out;
}

describe('optimizer at 2027 (planF)', () => {
  it('runs on 2027 law; result is stamped 2027, fresh, with canonical ceilings', () => {
    expect(asOfYear()).toBe(2027);
    const plan = planF_allTradCouple();
    const result = optimizeCached(plan, 'max-end-balance', { useNelderMead: false });
    expect(Number.isFinite(result.projection.endTotalReal)).toBe(true);

    const reproj = runProjection(applyResultToPlan(plan, result));
    expect(reproj.endTotalReal).toBeCloseTo(result.projection.endTotalReal, 0);
    expect(reproj.lifetimeFedTax).toBeCloseTo(result.projection.lifetimeFedTax, 0);

    const saved = applyResult(sampleSaved(plan), result);
    expect(saved.strategy.result!.asOfYear).toBe(2027);
    expect(resultStatus(saved)).toBe('fresh');
    expect(staleReason(saved)).toBeUndefined();

    const tops2027 = new Set(lawFor(2027).fedBracketsMFJ.map(([t]) => t));
    const tops2026 = new Set(y2026.values.fedBracketsMFJ!.map(([t]) => t));
    const cs = ceilings(saved);
    expect(cs.length).toBeGreaterThan(0);
    for (const c of cs) {
      expect(canonicalCeiling(c, 'MFJ'), String(c)).toBe(c);
      // Never a 2027 dollar top written in place of the bracket ID.
      if (tops2027.has(c)) expect(tops2026.has(c), String(c)).toBe(true);
    }
  }, engineTimeout(180_000));
});
