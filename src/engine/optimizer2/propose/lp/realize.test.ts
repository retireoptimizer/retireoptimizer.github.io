import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { LP_REFERENCE_POLICIES, handPlan, lpFidelityPlans } from '../../../__golden/lpFidelityCases';
import { runProjection } from '../../../projection';
import { optimizerInput } from '../../../strategy/optimizerInput';
import { extractConstants } from './constants';
import { loadHighs, setHighsLoader } from './solve';
import { nodeHighsLoader } from './highsNode';
import { DE_MINIMIS_PRETAX, realize, windowsFor, type DrawTarget } from './realize';
import { crudeReference, linearizationPasses, PASSES_DEFAULTS } from './passes';

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

const rowTargets = (proj: ReturnType<typeof runProjection>): DrawTarget[] =>
  proj.rows.map((r) => ({ wT: r.wdTax, wTr: r.wdTrd, wR: r.wdRth, cv: r.rothConv }));

describe('realize', () => {
  it('writes one window per decision year, de-minimis pre-tax as 0, convAmt in today\'s $', () => {
    const plan = lpFidelityPlans()['Z58+r'];
    const proj = runProjection(plan, { policy: LP_REFERENCE_POLICIES.crude(58) });
    const c = extractConstants(plan, proj);
    const targets = c.years.map((y, t) => ({ wT: 1000, wTr: t === 0 ? DE_MINIMIS_PRETAX - 1 : 3000, wR: 0, cv: 10_000 * y.IF + 0.4 }));
    const ws = windowsFor(c, targets, c.years.map(() => 0), true);
    const decision = c.years.filter((y) => y.eitherRetired);
    expect(ws).toHaveLength(decision.length);
    expect(ws[0]).toMatchObject({ fromAge: decision[0].ageA, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 10_000 });
    expect(ws[1]).toMatchObject({ pctTaxable: 0.25, pctTraditional: 0.75, pctRoth: 0 });
    expect(ws[ws.length - 1].toAge).toBe(120);
    expect(windowsFor(c, targets, c.years.map(() => 0), false).every((w) => w.convAmt === undefined)).toBe(true);
  });

  it('reproduces an engine policy\'s own draws (round trip) within $5', () => {
    for (const [name, pol] of [['Z58+r', 'taxableFirstConv60k'], ['Z65+r', 'bigConv200k']] as const) {
      const plan = lpFidelityPlans()[name];
      const proj = runProjection(plan, { policy: LP_REFERENCE_POLICIES[pol](plan.personA.retirementAge) });
      const c = extractConstants(plan, proj);
      const z = realize(plan, c, rowTargets(proj), { owns: true });
      expect(z.residual, name).toBeLessThan(5);
      expect(z.convResidual, name).toBeLessThan(c.IFlast);
      expect(Math.abs(z.proj.endTaxAdjustedReal - proj.endTaxAdjustedReal), name).toBeLessThan(50);
    }
  });

  it('round-trips with tax paid from brokerage (the pull is refreshed per iteration)', () => {
    const base = handPlan({ age: 66, years: 12, ss: 30_000, spend: 60_000, roth: 50_000 });
    const plan = { ...base, payTaxFromBrokerage: true };
    const proj = runProjection(plan, { policy: LP_REFERENCE_POLICIES.taxableFirstConv60k(66) });
    expect(proj.rows.some((r) => r.taxFromBrokerage > 0)).toBe(true);
    const c = extractConstants(plan, proj);
    const z = realize(plan, c, rowTargets(proj), { owns: true });
    expect(z.residual).toBeLessThan(5);
  });
});

describe('linearizationPasses', () => {
  it('Z58: improves on the crude reference in the engine, stops within the pass cap, reports per pass', () => {
    const plan = optimizerInput(lpFidelityPlans().Z58);
    const r = linearizationPasses(highs, plan, crudeReference(plan));
    expect(r.passes.length).toBeGreaterThanOrEqual(1);
    expect(r.passes.length).toBeLessThanOrEqual(PASSES_DEFAULTS.maxPasses);
    expect(r.best.ranOut).toBe(false);
    expect(r.best.score).toBeGreaterThan(r.reference.score + 1_000); // proposeSolve model gain +$3.2K
    for (const p of r.passes) {
      expect(Number.isFinite(p.engineScore)).toBe(true);
      expect(Math.abs(p.scoreGap)).toBeLessThan(Math.max(1_000, 0.01 * p.engineScore));
      // The dual bound in engine units sits at or above the pass's model score, less the drift
      // penalty and tie-breaks it leaves out (≲ $1 per year), and near it (P4.4).
      expect(p.bound).not.toBeNull();
      expect(p.bound!).toBeGreaterThanOrEqual(p.modelScore - plan.personA.planThroughAge);
      expect(p.bound! - p.modelScore).toBeLessThan(0.01 * p.modelScore);
    }
    expect(r.coverage.frozenKinds).toEqual([]); // ACA exact since P3.5
  }, 60_000);

  it('is deterministic', () => {
    const plan = optimizerInput(lpFidelityPlans().Z58);
    const a = linearizationPasses(highs, plan, crudeReference(plan));
    const b = linearizationPasses(highs, plan, crudeReference(plan));
    expect(b.best.policy).toEqual(a.best.policy);
    expect(b.passes.map((p) => p.engineScore)).toEqual(a.passes.map((p) => p.engineScore));
  }, 60_000);

  it('mode-owned conversions: never writes convAmt, the plan\'s mode sizes them', () => {
    const base = handPlan({ age: 66, years: 10, ss: 30_000 });
    const plan = optimizerInput({ ...base, conversion: { ...base.conversion, optimize: false, mode: 'bracket-fill', bracketCeiling: 94_300 } });
    const ref = crudeReference(plan);
    expect(ref.windows[0].convAmt).toBeUndefined();
    const r = linearizationPasses(highs, plan, ref, { maxPasses: 2 });
    expect(r.best.policy.windows.every((w) => w.convAmt === undefined)).toBe(true);
    expect(r.best.proj.rows.some((row) => row.rothConv > 0)).toBe(true);
  }, 60_000);
});
