import { afterAll, beforeAll, describe, it, expect } from 'vitest';
import { runProjection, effectiveBracketCeiling } from './projection';
import { optimizeCached } from './__testutil__/optimizeCached';
import { engineTimeout } from './__testutil__/testEngine';
import { applyResultToPlan } from './applyOptimizerResult';
import { planF_allTradCouple } from './__golden/plans';
import { samplePlan as defaultPlan } from '../schemas/plan';
import { law } from './law';
import { capViolations } from './__invariants__/conversionCap';
import { pinDate, unpinDate } from './__regression__/snapshotUtil';

/** The conversion.optimize gate, split out of optimizer.test.ts so its three optimizer runs (samplePlan
 *  twice, planF) run in parallel with the coordination suite: on v2 the combined file took ~6 min alone
 *  and ~15 min under opt-tier load (P7.3a). */

// Pinned: samplePlan's only bracket-fill room (~$36K at 65) depends on how many years the 2026 ceiling is
// indexed before that age; on a 2027 clock it is one fewer and the baseline converts nothing (2027 plan, P0.7).
beforeAll(pinDate);
afterAll(unpinDate);

describe('conversion.optimize gate', () => {
  it('mode=off, no policy → zero conversions everywhere (legacy path)', () => {
    const plan = defaultPlan();
    plan.conversion.mode = 'off';
    const proj = runProjection(plan);
    expect(proj.lifetimeConversion).toBe(0);
    for (const r of proj.rows) expect(r.rothConv, `year ${r.year}`).toBe(0);
  });

  it('mode=bracket-fill, no policy → conversions respect bracketCeiling', () => {
    const plan = defaultPlan();
    plan.conversion.mode = 'bracket-fill';
    // Reduce spending so the taxable account is not depleted before the conversion window.
    // samplePlan's default 150K/yr exhausts taxable by ~age 63, forcing all spending through
    // traditional, which alone exceeds the 12% ceiling → conv=0 is correct but the ceiling
    // assertion is unverifiable. 80K/yr leaves taxable available through the conversion window.
    plan.expenseStreams[0].annualAmount = 80000;
    const { startAge, endAge, bracketCeiling } = plan.conversion;
    const proj = runProjection(plan);
    expect(proj.lifetimeConversion).toBeGreaterThan(0);
    for (const r of proj.rows) {
      if (r.ageA < startAge || r.ageA > endAge) continue;
      // Skip years where conv=0: spending alone exceeds ceiling, engine correctly converts nothing.
      if (r.rothConv <= 0) continue;
      // Allow ~15K over ceiling: SS becomes taxable once the conversion is added, but the
      // estimate used for sizing assumed it wasn't (PI was below threshold pre-conversion).
      const taxableOrdReal = (r.ordIncome - r.stdDeduction) / r.inflationFactor;
      expect(
        taxableOrdReal,
        `year ${r.year} ageA=${r.ageA}: taxable ord income $${taxableOrdReal.toFixed(0)} exceeds ceiling $${bracketCeiling}`
      ).toBeLessThanOrEqual(bracketCeiling + 15000);
    }
  });

  it('withdrawalStrategy=bracketfill, pre-SS window → ceiling exactly honored (no SS feedback)', () => {
    // SS feedback from wdTrd is the main source of ceiling overshoot because the SS taxability
    // estimate uses wdTrd≈0 while actual wdTrd fills the bracket. Before SS starts, provisional
    // income = wdTrd + other income, so the estimate is accurate and the ceiling should hold to
    // within the gross-up loop's convergence tolerance (~$500).
    // This test pins the exact scenario the bugs affected: bracketfill withdrawal + taxable div yield.
    const plan = defaultPlan();
    plan.withdrawalStrategy = 'bracketfill';
    plan.withdrawalBracketCeiling = law().fedBracketsMFJ[2][0]; // 22% top
    plan.expenseStreams[0].annualAmount = 150000; // high spend forces bracket fill every year
    const proj = runProjection(plan);
    const ssStartAge = plan.personA.ssClaimAge;
    for (const r of proj.rows) {
      if (r.bracketOverridden) continue;
      if (r.phase !== 'Retire' && r.phase !== 'SemiRetire') continue;
      if (r.ageA >= ssStartAge) continue; // skip years with SS (feedback complicates the check)
      const baseStdD = r.stdDeduction - r.seniorBonus;
      const ceilingNominal = effectiveBracketCeiling(plan.withdrawalBracketCeiling, r.filingStatus, plan.personB ? 'MFJ' : 'Single') * r.inflationFactor;
      expect(
        r.ordIncome - baseStdD,
        `year ${r.year} ageA=${r.ageA}: taxableOrd ${(r.ordIncome - baseStdD).toFixed(0)} exceeds ceiling ${ceilingNominal.toFixed(0)} + 500`
      ).toBeLessThanOrEqual(ceilingNominal + 500);
    }
  });

  it('optimizeConversions=false, mode=off → optimizer leaves convAmt undefined and zero conversions', () => {
    const plan = defaultPlan();
    plan.conversion.mode = 'off';
    plan.conversion.optimize = false;
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    // CRITICAL: no numeric convAmt written (undefined, not 0) — else it would override the mode.
    for (const w of r.perYearPolicy.windows) {
      expect(w.convAmt, `window ${w.fromAge}-${w.toAge} convAmt must be undefined`).toBeUndefined();
    }
    expect(r.projection.lifetimeConversion).toBe(0);
  }, engineTimeout(150_000)); // v2 on samplePlan: 52–71 s alone, 152 s under opt-tier load (P5.10 step 4b in process)

  it('optimizeConversions=false, mode=bracket-fill → conversions follow the mode', () => {
    // When optimize=false, the optimizer must NOT set explicit convAmt on any window
    // (doing so would override bracket-fill and break the user's Pick-tab intent).
    // Conversions come from the mode and are never disabled by the adoption guard.
    const plan = defaultPlan();
    plan.conversion.mode = 'bracket-fill';
    plan.conversion.optimize = false;
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    for (const w of r.perYearPolicy.windows) {
      expect(w.convAmt, `window ${w.fromAge}-${w.toAge} convAmt must be undefined`).toBeUndefined();
    }
    expect(r.conversionsDisabled).toBeFalsy();
    // The mode sizes every conversion year: filled to the ceiling, never past it. The optimum may
    // convert nothing (samplePlan's same-year Roth draws net the room, design §6.5), so a positive
    // lifetime total is asserted on the baseline, where the mode is live.
    const { over, under } = capViolations(plan, r.projection, r.perYearPolicy);
    expect(over.map((c) => c.row.ageA), 'years over the ceiling').toEqual([]);
    expect(under.map((c) => c.row.ageA), 'years left short of the ceiling').toEqual([]);
    // Withdrawals still optimized: end balance beats the all-taxable, mode-driven baseline.
    const baseline = runProjection(plan); // no policy → all-taxable withdrawals + same mode conversions
    expect(baseline.lifetimeConversion).toBeGreaterThan(0);
    expect(r.projection.endTotalReal).toBeGreaterThanOrEqual(baseline.endTotalReal - 1);
  }, engineTimeout(150_000)); // v2 on samplePlan: 75–105 s alone, 166 s under opt-tier load (conversion cap C1)

  it('optimizeConversions=true (default) → optimizer populates numeric convAmt', () => {
    // An all-pre-tax couple, where conversions clearly pay; on samplePlan they gain too little to pass the
    // adoption guard once realized gains count toward taxable Social Security.
    const plan = planF_allTradCouple();
    plan.conversion = { ...plan.conversion, mode: 'off', optimize: true };
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    expect(r.perYearPolicy.windows.some((w) => w.convAmt != null)).toBe(true);
  }, engineTimeout(60_000));

  it('optimizeConversions=false round-trips: applied plan matches result.projection', () => {
    // Use applyResultToPlan (same path as the UI Apply button) so conversion.mode is correctly
    // overridden to 'off' when the adoption guard fires. Manually setting customPolicy alone
    // would leave conversion.mode=bracket-fill, resurrecting conversions (the landmine).
    const plan = defaultPlan();
    plan.conversion.mode = 'bracket-fill';
    plan.conversion.optimize = false;
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    const applied = applyResultToPlan(plan, r);
    const verify = runProjection(applied);
    expect(verify.endTotalReal).toBeCloseTo(r.projection.endTotalReal, 0);
  }, engineTimeout(60_000));
});
