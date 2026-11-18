/** Spec §8 fidelity on zeroReturnSingle (P2.2), decisions fixed to engine-realized draws. */
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { LP_GOLDEN_POLICIES, LP_REFERENCE_POLICIES, lpFidelityPlans, lpGoldenPlans } from '../../../__golden/lpFidelityCases';
import { runProjection } from '../../../projection';
import { loadHighs, setHighsLoader, solveLp } from './solve';
import { extractConstants } from './constants';
import { frozenFeatures } from './coverage';
import { fullScenarios } from '../../../__scorecard__/scenarios';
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

  // P2.4: every full-set plan the model supports whose reference reaches NIIT or the senior bonus.
  const niitSb = fullScenarios().flatMap((sc) => {
    const plan = sc.plan();
    if (frozenFeatures(plan).some((f) => f !== 'aca')) return []; // the P2.4 set: no residual-only features
    const rows = runProjection(plan, { policy: LP_GOLDEN_POLICIES.crude(plan.personA.retirementAge) }).rows;
    const niit = rows.some((r) => r.niit > 0), sb = rows.some((r) => r.seniorBonus > 0);
    return niit || sb ? [{ id: sc.id, plan, tag: [niit && 'niit', sb && 'bonus'].filter(Boolean).join('+') }] : [];
  });

  it('covers enough NIIT and senior-bonus plans', () => {
    expect(niitSb.filter((x) => x.tag.includes('niit')).length).toBeGreaterThanOrEqual(10);
    expect(niitSb.filter((x) => x.tag.includes('bonus')).length).toBeGreaterThanOrEqual(8);
  });

  for (const { id, plan, tag } of niitSb) {
    for (const [qn, pol] of Object.entries(LP_GOLDEN_POLICIES)) {
      it(`full set ${id} (${tag}) · ${qn}`, () => {
        const f = fidelity(highs, plan, pol(plan.personA.retirementAge));
        expect(f.status).toBe('optimal');
        expect(f.pass, JSON.stringify(f.worst)).toBe(true);
        for (const y of f.years) expect(Math.abs(y.niit[1] - y.niit[0])).toBeLessThanOrEqual(0.01);
      });
    }
  }

  // P3.5: every full-set plan whose reference pays an ACA premium, whatever else it holds (residuals
  // are exact at the reference), premium exact per year.
  const aca = fullScenarios().flatMap((sc) => {
    const plan = sc.plan();
    const rows = runProjection(plan, { policy: LP_GOLDEN_POLICIES.crude(plan.personA.retirementAge) }).rows;
    return rows.some((r) => r.acaPremium > 0) ? [{ id: sc.id, plan }] : [];
  });

  it('covers the ACA plans', () => expect(aca.length).toBeGreaterThanOrEqual(8));

  for (const { id, plan } of aca) {
    for (const [qn, pol] of Object.entries(LP_GOLDEN_POLICIES)) {
      it(`full set ${id} (aca) · ${qn}`, () => {
        const f = fidelity(highs, plan, pol(plan.personA.retirementAge));
        expect(f.status).toBe('optimal');
        expect(f.pass, JSON.stringify(f.worst)).toBe(true);
        for (const y of f.years) expect(Math.abs(y.aca[1] - y.aca[0])).toBeLessThanOrEqual(0.01);
      });
    }
  }

  it('freezes no quantity from the reference (ACA exact since P3.5)', () => {
    const plan = plans['Z58'];
    const f = fidelity(highs, plan, LP_REFERENCE_POLICIES.crude(58));
    expect(f.frozenKinds).toEqual([]);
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
