/** Per-piece LP fidelity on 7-year hand plans (P2.3, spec §8 unit tests). Each test walks income
 *  across a piece's breakpoints with per-year conversions and checks the model reproduces the
 *  engine's value of that piece every year, and that the walk actually visited every regime. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy } from '../../../blendPolicy';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { handPlan, yearlyPolicy } from '../../../__golden/lpFidelityCases';
import { runProjection } from '../../../projection';
import { taxableSocialSecurity } from '../../../tax';
import { ACA_MAGI_FLOOR, acaNetPremium, federalPovertyLevel } from '../../../aca';
import { loadHighs, setHighsLoader } from './solve';
import { nodeHighsLoader } from './highsNode';
import { fidelity, type FidelityResult } from './fidelity';
import { ssSegments, orderingNeeded, acaRegimes, acaRegimeValue } from './model';

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

function check(plan: Plan, policy: BlendPolicy): { f: FidelityResult; rows: ReturnType<typeof runProjection>['rows'] } {
  const rows = runProjection(plan, { policy }).rows;
  const f = fidelity(highs, plan, policy);
  expect(f.status).toBe('optimal');
  expect(f.pass, JSON.stringify(f.worst)).toBe(true);
  return { f, rows };
}

const CONV_WALK = [0, 10_000, 25_000, 45_000, 90_000, 200_000, 650_000];

describe('ssSegments', () => {
  it('matches the engine function at every breakpoint and midpoint', () => {
    for (const fs of ['Single', 'MFJ'] as const) {
      for (const ss of [5_000, 8_000, 20_000, 48_000, 90_000]) {
        const segs = ssSegments(ss, fs);
        let pi = 0, t = 0;
        for (const s of segs) {
          const len = Number.isFinite(s.len) ? s.len : 50_000;
          for (const frac of [0, 0.5, 1]) {
            expect(t + s.slope * len * frac).toBeCloseTo(taxableSocialSecurity(pi + len * frac, ss, fs), 6);
          }
          pi += len; t += s.slope * len;
        }
      }
    }
  });

  it('needs ordering binaries only where a later slope is lower', () => {
    expect(orderingNeeded([0, 0.5, 0.85])).toEqual([false, false]);
    expect(orderingNeeded([0, 0.5, 0.85, 0])).toEqual([false, true, true]);
    expect(orderingNeeded([0, 0.5, 0, 0.85, 0])).toEqual([false, true, true, true]);
  });
});

describe('acaRegimes', () => {
  const at = (P: number, F: number, M: number) => {
    const regs = acaRegimes(P, F);
    let r = 0;
    regs.forEach((g, i) => { if (g.lo < M || (g.lo === M && !g.lowerOwns)) r = i; });
    return acaRegimeValue(regs[r], M);
  };
  it('matches acaNetPremium across every regime, capped and uncapped', () => {
    for (const hh of [1, 2, 4]) {
      for (const IF of [1, 1.37]) {
        const F = federalPovertyLevel(hh) * IF;
        for (const P of [1_500, 3_000, 6_000, 18_000, 40_000]) {
          for (let r = -0.1; r <= 5; r += 0.0137) {
            const M = r * F;
            expect(at(P, F, M)).toBeCloseTo(acaNetPremium({ magi: M, householdSize: hh, annualBenchmarkPremium: P, inflationFactor: IF }), 6);
          }
          // Rounding dust under the floor counts as no income; the floor itself is below 100% FPL.
          for (const M of [1e-12, ACA_MAGI_FLOOR - 1e-9, ACA_MAGI_FLOOR]) {
            expect(at(P, F, M)).toBe(acaNetPremium({ magi: M, householdSize: hh, annualBenchmarkPremium: P, inflationFactor: IF }));
          }
          for (const r of [0, 1, 1.33, 1.5, 2, 2.5, 3, 4]) {
            expect(at(P, F, r * F)).toBeCloseTo(acaNetPremium({ magi: r * F, householdSize: hh, annualBenchmarkPremium: P, inflationFactor: IF }), 6);
          }
        }
      }
    }
  });
});

describe('LP pieces on hand plans', () => {
  it('Social Security: every §86 segment, single (uncapped tier 1)', () => {
    const plan = handPlan({ age: 70, years: 7, ss: 30_000 });
    const { f } = check(plan, yearlyPolicy(70, CONV_WALK));
    const ratios = f.years.map((y) => y.taxableSS[0] / (30_000 * Math.pow(1.025, 0)));
    for (const y of f.years) expect(y.taxableSS[1]).toBeCloseTo(y.taxableSS[0], 2);
    expect(ratios.some((r) => r === 0)).toBe(true); // below base
    expect(ratios.some((r) => r > 0 && r < 0.5)).toBe(true); // 50% tier
    expect(ratios.some((r) => r > 0.5 && r < 0.84)).toBe(true); // 85% tier
    expect(f.years.some((y) => Math.abs(y.taxableSS[0] - 0.85 * (y.taxableSS[0] / 0.85)) < 1 && y.taxableSS[0] > 0.849 * 30_000)).toBe(true); // capped
  });

  it('Social Security: tier-1 cap below the upper threshold (small benefit), MFJ', () => {
    const plan = handPlan({ age: 70, years: 7, ss: 8_000, couple: true });
    const { f } = check(plan, yearlyPolicy(70, [0, 5_000, 10_000, 14_000, 20_000, 40_000, 150_000]));
    for (const y of f.years) expect(y.taxableSS[1]).toBeCloseTo(y.taxableSS[0], 2);
    expect(new Set(f.years.map((y) => Math.round(y.taxableSS[0]))).size).toBeGreaterThanOrEqual(4);
  });

  it('LTCG: gains land in the 0%, 15% and 20% bands, including the leftover-deduction quirk', () => {
    const plan = handPlan({ age: 66, years: 7, ss: 0, taxable: 3_000_000, basisPct: 0.1, spend: 120_000, divYield: 0 });
    const { f, rows } = check(plan, yearlyPolicy(66, [0, 5_000, 40_000, 120_000, 500_000, 700_000, 0], [1, 0, 0]));
    for (const y of f.years) expect(y.ltcg[1]).toBeCloseTo(y.ltcg[0], 2);
    const O = rows.map((r) => Math.max(0, r.ordIncome - r.stdDeduction) / r.inflationFactor);
    expect(O.some((o) => o === 0)).toBe(true); // deduction partly unused: gains still start at 0 (Appendix A.1)
    expect(O.some((o) => o > 49_450 && o < 545_500)).toBe(true);
    expect(O.some((o) => o > 545_500)).toBe(true);
  });

  it('IRMAA: tiers switch on the two-year lookback (same year for t < 2)', () => {
    const plan = handPlan({ age: 67, years: 7, ss: 20_000, traditional: 4_000_000 });
    const { f } = check(plan, yearlyPolicy(67, [150_000, 0, 30_000, 60_000, 110_000, 500_000, 0]));
    for (const y of f.years) expect(y.irmaa[1]).toBeCloseTo(y.irmaa[0], 2);
    expect(new Set(f.years.map((y) => Math.round(y.irmaa[0]))).size).toBeGreaterThanOrEqual(4);
    expect(f.years[0].irmaa[0]).toBeGreaterThan(0); // year 0 uses its own MAGI
  });

  it('NY: retirement exclusion and progressive brackets', () => {
    const plan = handPlan({ age: 66, years: 7, ss: 20_000, state: 'NY' });
    const { f } = check(plan, yearlyPolicy(66, [0, 5_000, 15_000, 40_000, 150_000, 400_000, 2_500_000]));
    for (const y of f.years) expect(y.st[1]).toBeCloseTo(y.st[0], 2);
    expect(f.years.filter((y) => y.st[0] === 0).length).toBeGreaterThanOrEqual(1);
    expect(new Set(f.years.map((y) => Math.round(y.st[0]))).size).toBeGreaterThanOrEqual(5);
  });

  it('NIIT: zero, MAGI branch and NII branch (dividends + low-basis draws)', () => {
    const plan = handPlan({ age: 66, years: 7, ss: 0, taxable: 3_000_000, basisPct: 0.1, spend: 120_000, divYield: 0.03 });
    const { f, rows } = check(plan, yearlyPolicy(66, [0, 60_000, 120_000, 180_000, 400_000, 900_000, 0], [1, 0, 0]));
    for (const y of f.years) expect(y.niit[1]).toBeCloseTo(y.niit[0], 2);
    const nii = rows.map((r) => r.ltcg + r.ordinaryDiv);
    expect(rows.some((r) => r.niit === 0)).toBe(true);
    expect(rows.some((r, t) => r.niit > 0 && r.niit < 0.038 * nii[t] - 1)).toBe(true); // MAGI − threshold binds
    expect(rows.some((r, t) => r.niit > 0 && Math.abs(r.niit - 0.038 * nii[t]) < 0.01)).toBe(true); // NII binds
  });

  it('senior bonus: full, phasing out and gone (2026–2028), single and MFJ', () => {
    for (const [couple, convs] of [[false, [0, 90_000, 300_000]], [true, [40_000, 200_000, 400_000]]] as const) {
      const plan = handPlan({ age: 66, years: 7, ss: 20_000, couple, divYield: 0 });
      const { f, rows } = check(plan, yearlyPolicy(66, [...convs, 0, 0, 0, 0]));
      for (const y of f.years) expect(y.fed[1]).toBeCloseTo(y.fed[0], 2);
      const full = couple ? 12_000 : 6_000;
      expect(rows.slice(0, 3).map((r) => r.seniorBonus > 0 && r.seniorBonus < full ? 'part' : r.seniorBonus === full ? 'full' : 'none'))
        .toEqual(['full', 'part', 'none']);
      expect(rows.slice(3).every((r) => r.seniorBonus === 0)).toBe(true); // after 2028
    }
  });

  it('senior bonus after a death counts the deceased (Appendix A.2), either survivor', () => {
    const base = handPlan({ age: 66, years: 7, ss: 20_000, couple: true, divYield: 0 });
    for (const plan of [
      { ...base, personB: { ...base.personB!, planThroughAge: 66 } },
      { ...base, personA: { ...base.personA, planThroughAge: 66 } },
    ]) {
      const { f, rows } = check(plan, yearlyPolicy(66, [0, 0, 60_000, 0, 0, 0, 0]));
      for (const y of f.years) expect(y.fed[1]).toBeCloseTo(y.fed[0], 2);
      expect(rows[1].filingStatus).toBe('Single');
      expect(rows[1].seniorBonus).toBe(12_000); // two people's bonus on a Single return
      expect(rows[2].seniorBonus).toBeCloseTo(12_000 - 0.12 * (rows[2].magi - 75_000), 6); // both rates, Single threshold
    }
  });

  it('ACA: below FPL, Medicaid, every band, the P cap and the 4F cliff, single and MFJ', () => {
    // MAGI = conversion only: no SS, no dividends, no returns (full-basis taxable draws stay gain-free), no inflation.
    for (const [couple, benchmark, ratios] of [
      [true, 9_000, [0.5, 1.1, 1.4, 1.7, 2.2, 2.7, 3.5, 4.5, 0.3]],
      [false, 3_000, [0.5, 1.2, 1.4, 1.6, 1.8, 2.1, 2.4, 4.5, 0.3]], // M* ≈ 2.36F
    ] as const) {
      const base = handPlan({ age: 55, years: 9, ss: 0, couple, taxable: 2_000_000, basisPct: 1, divYield: 0, returns: 0, inflation: 0, spend: 60_000 });
      const hh = couple ? 2 : 1;
      const plan: Plan = { ...base, assumptions: { ...base.assumptions, modelACA: true, acaBenchmarkPremium: benchmark, acaHouseholdSize: hh, acaNoSubsidy: false } };
      const F = federalPovertyLevel(hh);
      const { f, rows } = check(plan, yearlyPolicy(55, ratios.map((r) => Math.round(r * F)), [1, 0, 0]));
      for (const y of f.years) expect(y.aca[1]).toBeCloseTo(y.aca[0], 2);
      const P = benchmark * hh;
      const kinds = rows.map((r) => {
        const x = r.acaMagi / F;
        return r.acaPremium === P ? (x < 1 ? 'poor' : 'full') : r.acaPremium === 0 ? 'medicaid' : 'band';
      });
      expect(kinds).toContain('poor');
      expect(kinds).toContain('medicaid');
      expect(kinds.filter((k) => k === 'band').length).toBeGreaterThanOrEqual(4);
      expect(kinds).toContain('full'); // MFJ: past 4F; single: capped at P inside the bands
    }
  });

  it('CA and CUSTOM flat state tax, couple', () => {
    for (const [state, rate] of [['CA', undefined], ['CUSTOM', 0.045]] as const) {
      const plan = handPlan({ age: 66, years: 7, ss: 30_000, state, customStateTaxRate: rate, couple: true });
      const { f } = check(plan, yearlyPolicy(66, CONV_WALK));
      for (const y of f.years) expect(y.st[1]).toBeCloseTo(y.st[0], 2);
    }
  });
});
