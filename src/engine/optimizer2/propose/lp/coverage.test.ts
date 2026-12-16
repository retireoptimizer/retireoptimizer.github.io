/** Frozen-constant mode (D8, P2.5): plans with features the model does not represent reproduce
 *  the reference projection through per-year residuals; plans without them carry none. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import type { Plan } from '../../../../schemas/plan';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { LP_GOLDEN_POLICIES, handPlan, lpFidelityPlans, lpGoldenPlans, yearlyPolicy } from '../../../__golden/lpFidelityCases';
import { fullScenarios } from '../../../__scorecard__/scenarios';
import { runProjection } from '../../../projection';
import { loadHighs, setHighsLoader } from './solve';
import { nodeHighsLoader } from './highsNode';
import { extractConstants } from './constants';
import { coverage, frozenFeatures } from './coverage';
import { fidelity } from './fidelity';
import { proposeSolve } from './search';

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

const withEvents = (p: Plan, events: Plan['lumpSumEvents']): Plan => ({ ...p, lumpSumEvents: events });

describe('frozenFeatures', () => {
  it('detects each residual-only feature, ACA from the rows and pre-tax caps from the policy', () => {
    const base = handPlan({ age: 66, years: 7, ss: 20_000 });
    expect(frozenFeatures(base)).toEqual([]);
    const ev = (bucket: NonNullable<Plan['lumpSumEvents']>[number]['bucket']) =>
      [{ id: bucket, description: bucket, whose: 'A' as const, bucket, age: 67, amount: 50_000 }];
    expect(frozenFeatures(withEvents(base, ev('taxable')))).toEqual(['lumpSum']);
    expect(frozenFeatures(withEvents(base, ev('inheritedRoth')))).toEqual(['inherited']);
    const goldens = lpGoldenPlans();
    expect(frozenFeatures(goldens.A, { policy: { windows: [{ fromAge: 60, toAge: 120, pctTaxable: 0, pctTraditional: 1, pctRoth: 0, tradCap: 50_000 }] } }))
      .toContain('tradCap');
    const byId = Object.fromEntries(fullScenarios().map((s) => [s.id, s]));
    expect(frozenFeatures(byId.Q.plan())).toContain('qcd');
    expect(frozenFeatures(byId.R.plan())).toContain('hsa');
    expect(frozenFeatures(byId.S.plan())).toContain('tips');
  });
});

describe('frozen-constant residuals', () => {
  it('are float noise on plans without residual-only features', () => {
    for (const plan of Object.values({ ...lpFidelityPlans(), ...lpGoldenPlans() })) {
      const policy = LP_GOLDEN_POLICIES.mixedConv40k(plan.personA.retirementAge);
      const proj = runProjection(plan, { policy });
      const c = extractConstants(plan, proj);
      const cov = coverage(plan, c, [], { rows: proj.rows, policy });
      // IL rows over the §204(g) AGI cap: the model keeps the exemption (PS.4), so resid.st holds the
      // denied exemption (at most 4.95% × (2 × basic + 2 × $1,000), scaled basic). Every other channel is noise.
      const capped = cov.frozen.includes('stateAgiCap');
      for (const [k, v] of Object.entries(cov.residual)) expect(v, k).toBeLessThanOrEqual(capped && k === 'st' ? 0.0495 * (2 * 2_925 * 3 + 2_000) : 0.01);
      expect(Math.abs(c.scoreOffset)).toBeLessThanOrEqual(0.01);
      expect(c.checks.cash).toBeLessThanOrEqual(0.01);
      expect(c.checks.ss).toBeLessThanOrEqual(0.01);
    }
  });

  it('hand plan: taxable lump sum, inherited pre-tax IRA, inherited Roth and inherited HSA', () => {
    const plan = withEvents(handPlan({ age: 66, years: 7, ss: 20_000, spend: 60_000 }), [
      { id: 't', description: 't', whose: 'A', bucket: 'taxable', age: 67, amount: 150_000 },
      { id: 'i', description: 'i', whose: 'A', bucket: 'inheritedPreTaxIRA', age: 66, amount: 300_000, ownerStartedRmds: true },
      { id: 'r', description: 'r', whose: 'A', bucket: 'inheritedRoth', age: 68, amount: 80_000 },
      { id: 'h', description: 'h', whose: 'A', bucket: 'inheritedHSA', age: 69, amount: 40_000 },
    ]);
    const policy = yearlyPolicy(66, [0, 30_000, 60_000, 0, 90_000, 0, 0]);
    const proj = runProjection(plan, { policy });
    const c = extractConstants(plan, proj);
    expect(frozenFeatures(plan)).toEqual(['lumpSum', 'inherited']);
    expect(Math.max(...c.years.map((y) => y.resid.T))).toBeGreaterThan(100_000); // the taxable injection
    expect(Math.max(...c.years.map((y) => y.resid.ord))).toBeGreaterThan(30_000); // inherited HSA + forced IRA draws
    expect(c.checks.cash).toBeLessThanOrEqual(0.01);
    expect(c.checks.ss).toBeLessThanOrEqual(0.01);
    const f = fidelity(highs, plan, policy);
    expect(f.status).toBe('optimal');
    expect(f.pass, JSON.stringify(f.worst)).toBe(true);
  });

  // Every full-set plan with a residual-only feature, both reference policies (the full sweep over
  // all 89 plans is the heavy-tier P2.6 study).
  const featured = fullScenarios().flatMap((sc) => {
    const plan = sc.plan();
    const ff = frozenFeatures(plan).filter((f) => f !== 'aca');
    return ff.length ? [{ id: sc.id, plan, ff }] : [];
  });

  it('covers every residual-only feature in the full set', () => {
    const seen = new Set(featured.flatMap((x) => x.ff));
    for (const f of ['hsa', 'tips', 'qcd', 'inherited'] as const) expect(seen.has(f), f).toBe(true);
    expect(featured.length).toBeGreaterThanOrEqual(30);
  });

  for (const { id, plan, ff } of featured) {
    for (const [qn, pol] of Object.entries(LP_GOLDEN_POLICIES)) {
      it(`full set ${id} [${ff}] · ${qn}`, () => {
        const policy = pol(plan.personA.retirementAge);
        const proj = runProjection(plan, { policy });
        const c = extractConstants(plan, proj);
        expect(c.checks.cash).toBeLessThanOrEqual(0.01);
        expect(c.checks.ss).toBeLessThanOrEqual(0.01);
        const f = fidelity(highs, plan, policy);
        expect(f.status).toBe('optimal');
        expect(f.pass, JSON.stringify(f.worst)).toBe(true);
        expect(f.scoreRelErr).toBeLessThanOrEqual(1e-8);
      });
    }
  }

  it('free mode stays feasible on a feature plan that does not run out', () => {
    const sc = fullScenarios().find((s) => s.id === 'Q')!;
    const plan = sc.plan();
    const proj = runProjection(plan, { policy: LP_GOLDEN_POLICIES.crude(plan.personA.retirementAge) });
    expect(proj.ranOut).toBe(false);
    const r = proposeSolve(highs, extractConstants(plan, proj), { timeLimitSec: 3, maxPasses: 1 });
    expect(['optimal', 'time-limit']).toContain(r.status);
    expect(r.score).toBeGreaterThanOrEqual(r.startScore - 1);
  }, 30_000);
});
