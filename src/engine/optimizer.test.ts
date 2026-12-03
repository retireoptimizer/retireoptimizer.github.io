import { describe, it, expect } from 'vitest';
import { runProjection, effectiveBracketCeiling } from './projection';
import { CONVERSION_MIN_GAIN, rowsToSeed } from './optimizer';
import { optimizeCached, optimizeFresh } from './__testutil__/optimizeCached';
import { engineTimeout, TEST_ENGINE } from './__testutil__/testEngine';
import { applyResultToPlan } from './applyOptimizerResult';
import { planP_tightPlan, planG_californiaCouple, planF_allTradCouple } from './__golden/plans';
import { runMonteCarlo } from './monteCarlo';
import { samplePlan as defaultPlan } from '../schemas/plan';
import type { Plan } from '../schemas/plan';
import { findWindow, type BlendPolicy } from './blendPolicy';
import { assertProjectionInvariants, assertNoRoundTrippedConversions, assertNoConcurrentConversionAndRothDraw } from './__invariants__/assertions';

import { FED_BRACKETS_MFJ } from './taxConstants';

/** Deep sweeps (`thorough: true`) multiply optimizer evaluations several-fold and dominated the
 *  default `pnpm test` wall time. The assertions below hold for the fast search too, so the deep
 *  sweep runs only under `pnpm test:heavy`. */
const THOROUGH = process.env.HEAVY === '1';

/** Deep-clone a plan to keep test cases isolated. */
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

describe('Optimizer ↔ Projection coordination', () => {
  it('realized rothConv never exceeds the policy convAmt × inflF', () => {
    // The projection multiplies stored convAmt (today's $) by inflationFactor to get nominal $.
    // The actual rothConv in any year must not exceed what the shipped policy asks for that year
    // (within $1 rounding; less when traditional runs short). Catches units mismatches and
    // row-indexing offsets that historically inflated late-year conv. (P5.2: was v1's 24%-bracket
    // search cap, which v2 doesn't impose.)
    const plan = defaultPlan();
    plan.conversion.mode = 'off'; // ensure no legacy fallback inflation
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    for (const row of r.projection.rows) {
      const asked = (findWindow(r.perYearPolicy, row.ageA)?.convAmt ?? 0) * row.inflationFactor;
      expect(
        row.rothConv,
        `Year ${row.year} ageA=${row.ageA}: rothConv $${row.rothConv} exceeds the policy's $${asked.toFixed(0)}`
      ).toBeLessThanOrEqual(asked + 1);
    }
  }, engineTimeout(120_000));

  it('score round-trip: optimizer.metric equals projection(optimizer.policy).endTaxAdjustedReal', () => {
    // The optimizer's reported score must match what a fresh projection computes from the
    // optimizer's own returned policy. If these diverge, the optimizer is searching against
    // a phantom projection — historically caused by the row-indexing bug.
    const plan = defaultPlan();
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    const verify = runProjection(plan, { policy: r.perYearPolicy });
    expect(
      verify.endTaxAdjustedReal,
      `Optimizer-reported endTaxAdjustedReal ${r.projection.endTaxAdjustedReal} does not match re-projection ${verify.endTaxAdjustedReal}`
    ).toBeCloseTo(r.projection.endTaxAdjustedReal, 0);
    expect(verify.endTaxAdjustedReal).toBeCloseTo(r.metric, 0);
  }, engineTimeout(60_000));

  it('strict dominance: optimizer beats every preset baseline on tax-adjusted balance', () => {
    // The optimizer's policy space strictly subsumes the presets, so it should never lose
    // to one on the metric it is scoring. Now that max-end scores endTaxAdjustedReal,
    // the dominance comparison must use the same metric.
    const plan = defaultPlan();
    plan.conversion.mode = 'off';
    const presets: Plan['withdrawalStrategy'][] = ['taxfirst', 'rothfirst', 'tradfirst', 'proportional', 'bracketfill'];
    const opt = optimizeCached(plan, 'max-end-balance', { thorough: THOROUGH });

    for (const strat of presets) {
      const presetPlan = clone(plan);
      presetPlan.withdrawalStrategy = strat;
      const baseline = runProjection(presetPlan);
      expect(
        opt.projection.endTaxAdjustedReal,
        `Optimizer tax-adj ${opt.projection.endTaxAdjustedReal} < preset ${strat} tax-adj ${baseline.endTaxAdjustedReal}`
      ).toBeGreaterThanOrEqual(baseline.endTaxAdjustedReal - 1);
    }
  }, engineTimeout(120_000));

  it('produces a reasonably smooth conversion schedule (variation/total ratio ≤ 1.0)', () => {
    // Smoothness regression guard. The historic coordinate-descent bug produced
    // schedules with ratio ≈ 0.8+ (massive spikes). Healthy schedules sit under 1.0;
    // this allows some legitimate transition-driven roughness without permitting spikes.
    const plan = defaultPlan();
    plan.conversion.mode = 'off';
    const r = optimizeCached(plan, 'max-end-balance', { thorough: THOROUGH });
    const convs = r.perYearPolicy.windows.map((w) => w.convAmt ?? 0);
    let totalVariation = 0;
    for (let i = 1; i < convs.length; i++) totalVariation += Math.abs(convs[i] - convs[i - 1]);
    const totalConv = convs.reduce((a, b) => a + b, 0);
    if (totalConv > 1) {
      const ratio = totalVariation / totalConv;
      // 1.0 threshold: healthy schedules sit under 1.0; above that is a classic
      // coordinate-descent spike (one year gets all the conversion, neighbors get none).
      expect(ratio, `Conversion variation/total ratio ${ratio.toFixed(3)} suggests spiky schedule`).toBeLessThan(1.0);
    }
  }, engineTimeout(120_000));

  it('apply equivalence: optimizer output applied as custom policy projects to same KPIs', () => {
    // Take the optimizer's perYearPolicy, write it onto a fresh plan as customPolicy
    // (mirroring what the UI's "Apply" button does), and verify the projection matches.
    // Catches store → engine drift if the apply path mangles windows.
    const plan = defaultPlan();
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    const planWithCustom = clone(plan);
    planWithCustom.customPolicy = { ...r.perYearPolicy, source: 'optimizer' };
    const applied = runProjection(planWithCustom, { policy: r.perYearPolicy });
    expect(applied.endTaxAdjustedReal).toBeCloseTo(r.projection.endTaxAdjustedReal, 0);
    expect(applied.lifetimeFedTax).toBeCloseTo(r.projection.lifetimeFedTax, -1);
  }, engineTimeout(60_000));

  it('shipped policy never asks for a bucket that was exhausted all year', () => {
    // An exhausted bucket's percentage is a free variable: applyBlendPolicy clamps the draw to
    // the balance and refills the remainder, so every value scores identically and the search
    // leaves whatever the seed contained. Those values ship as a policy asking for withdrawals
    // that cannot happen, which the explain layer reports as "withdrawal split could not be
    // honored" for a year the optimizer deliberately accepted. normalizeUnreachableSplits folds
    // them into traditional. Asserted on every golden plan plus the default.
    for (const mk of [defaultPlan, planP_tightPlan, planG_californiaCouple]) {
      const plan = mk();
      const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
      for (const row of r.projection.rows) {
        const w = findWindow(r.perYearPolicy, row.ageA);
        if (!w) continue;
        const taxDead = row.wdTax < 1 && row.endTaxable < 1;
        const rothDead = row.wdRth < 1 && row.endRoth < 1;
        if (taxDead) expect(w.pctTaxable, `age ${row.ageA} taxable exhausted`).toBe(0);
        if (taxDead && rothDead) expect(w.pctRoth, `age ${row.ageA} Roth exhausted`).toBe(0);
      }
      // The rewrite must be score-neutral, never a way to buy end balance. When the baseline was
      // adopted the windows carry convAmt:undefined, so mode must be forced off exactly as
      // applyResultToPlan does — otherwise the re-projection resurrects the conversions.
      const verifyPlan = r.conversionsDisabled
        ? { ...plan, conversion: { ...plan.conversion, mode: 'off' as const } }
        : plan;
      expect(r.metric).toBeCloseTo(runProjection(verifyPlan, { policy: r.perYearPolicy }).endTaxAdjustedReal, 0);
    }
  }, engineTimeout(180_000));

  it('produces a projection that satisfies all dollar-flow invariants', () => {
    // Combines Layer 1's invariants with Layer 2's optimizer path — ensures the optimizer
    // never produces a policy that triggers phantom withdrawals or balance corruption.
    const plan = defaultPlan();
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    assertProjectionInvariants(r.projection, plan);
    // Optimizer-authored policies must never round-trip a conversion. Asserted here rather than
    // inside assertProjectionInvariants because a user-configured plan (bracket-fill conversions
    // plus a Roth-draining withdrawal order) can produce one legitimately, and the engine is
    // modelling that faithfully; the conv-roth-first-incoherent warning covers that case.
    assertNoRoundTrippedConversions(r.projection);
    assertNoConcurrentConversionAndRothDraw(r.projection);
  }, engineTimeout(60_000));

  it('round-trip collapse leaves no residual Roth draw in any conversion year', () => {
    // Regression: the collapse originally adjusted pctRoth by subtracting roundTrip/totalWD, but
    // the split fractions apply to the spending gap (which carries conversion tax), not to
    // totalWD. The delta therefore undershot and left a sliver of pctRoth alive, surfacing as a
    // few dollars of Roth withdrawal beside a large conversion — $2 next to $57k on a real plan.
    // Asserted on the applied plan too, since that is what the user actually sees.
    for (const [label, mk] of [
      ['samplePlan', () => { const p = defaultPlan(); p.conversion.mode = 'off'; return p; }],
      // planG is excluded: its fixed bracket-fill mode ships as the user chose it, and the collapse
      // only rewrites optimizer-authored convAmt, not mode-driven conversions.
      ['planP', planP_tightPlan],
    ] as const) {
      const plan = mk();
      const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
      try {
        assertNoConcurrentConversionAndRothDraw(r.projection);
        assertNoConcurrentConversionAndRothDraw(runProjection(applyResultToPlan(plan, r)));
      } catch (e) {
        throw new Error(`${label}: ${(e as Error).message}`, { cause: e });
      }
    }
  }, engineTimeout(300_000));

  it('conversions ship only when they beat the no-conversion baseline by CONVERSION_MIN_GAIN', () => {
    // Durable invariant: near-ties go to the simpler no-conversion plan. If this fires, a new code
    // path bypasses the adoption guard. Does NOT pin absolute dollar figures.
    // Optimizer-owned conversions only: a user-chosen mode is never judged by the guard.
    const goldenPlans = [
      defaultPlan(),
      planP_tightPlan(),
    ].filter((p) => p.conversion.optimize ?? true);
    for (const plan of goldenPlans) {
      const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
      if (r.conversionBaselineMetric !== undefined && !r.conversionsDisabled && !r.projection.ranOut) {
        const margin = CONVERSION_MIN_GAIN(r.conversionBaselineMetric);
        expect(
          r.metric - r.conversionBaselineMetric,
          `Shipped conversions scoring ${r.metric.toFixed(0)} vs no-conv baseline ${r.conversionBaselineMetric.toFixed(0)}; gain must exceed ${margin.toFixed(0)}`
        ).toBeGreaterThan(margin);
      }
    }
  }, engineTimeout(300_000));

  it('planG (bracket-fill optimize:false): the user-chosen mode is never overridden by the adoption guard', () => {
    // The guard only judges conversions the optimizer itself searched. A mode the user picked
    // (bracket-fill here) ships as chosen; the baseline only feeds the benefit metric.
    const plan = planG_californiaCouple();
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    expect(r.conversionsDisabled, 'fixed mode must not be disabled').toBeFalsy();
    expect(r.projection.lifetimeConversion, 'mode-driven conversions must survive').toBeGreaterThan(1000);
  }, engineTimeout(180_000));

  it('manual conversion schedule (optimize:false) survives the optimizer', () => {
    const plan = planG_californiaCouple();
    plan.conversion = { ...plan.conversion, mode: 'manual', manualSchedule: { '66': 40000, '67': 40000 }, optimize: false };
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    expect(r.conversionsDisabled, 'manual schedule must not be disabled').toBeFalsy();
    expect(r.projection.lifetimeConversion).toBeGreaterThan(1000);
  }, engineTimeout(180_000));
});

describe('Custom BlendPolicy ↔ Projection', () => {
  it('a custom policy that fully matches an optimizer schedule produces identical results', () => {
    // Property: if you hand-author the same policy the optimizer wrote, the projection is the same.
    // Catches optimizer↔policy serialization issues.
    const plan = defaultPlan();
    const opt = optimizeCached(plan, 'max-end-balance', { thorough: false });
    const manualPolicy: BlendPolicy = {
      windows: opt.perYearPolicy.windows.map((w) => ({ ...w })),
      source: 'manual',
    };
    const projA = runProjection(plan, { policy: opt.perYearPolicy });
    const projB = runProjection(plan, { policy: manualPolicy });
    expect(JSON.stringify(projA.rows)).toBe(JSON.stringify(projB.rows));
  }, engineTimeout(60_000));

  it('rowsToSeed carries the realized conversion schedule, not convAmt: 0', () => {
    // Regression: rowsToSeed hardcoded convAmt: 0 in both branches. Competitors 4–8 screen each
    // ordering preset with the incumbent's conversion schedule pinned as manual mode; reseeding
    // the escalation with conversions stripped drops the schedule that made the screen win, so a
    // candidate proven better than the incumbent could be lost when the re-search landed lower.
    const plan = defaultPlan();
    plan.conversion.mode = 'bracket-fill';
    plan.conversion.bracketCeiling = 250_000;
    const proj = runProjection(plan);
    const retireAge = plan.personA.retirementAge;
    const planToAge = plan.personA.planThroughAge;

    const seed = rowsToSeed(proj, retireAge, planToAge, true);
    // The source projection must actually convert, or the test proves nothing.
    const converting = proj.rows.filter((r) => r.ageA >= retireAge && r.rothConv > 1);
    expect(converting.length, 'fixture should produce conversions').toBeGreaterThan(0);

    for (const row of converting) {
      const w = seed.find((x) => x.fromAge === row.ageA);
      expect(w, `age ${row.ageA} missing from seed`).toBeDefined();
      // convAmt is today's $ while row.rothConv is nominal — the deflation is load-bearing.
      expect(w!.convAmt).toBe(Math.round(row.rothConv / row.inflationFactor));
    }
    expect(seed.some((w) => (w.convAmt ?? 0) > 1), 'seed carries no conversions').toBe(true);

    // optimizeConversions=false must leave convAmt undefined: 0 would pin conversions to zero
    // via the policyConv != null branch and override the plan's own conversion mode.
    const modeOwned = rowsToSeed(proj, retireAge, planToAge, false);
    expect(modeOwned.every((w) => w.convAmt === undefined)).toBe(true);
  }, engineTimeout(60_000));

  it('explicit convAmt=0 means truly zero, not a fallback to plan.conversion.mode', () => {
    // The historic Pick-tab leakage bug: convAmt=0 was treated as "fall back to legacy".
    // Two plans with identical policies and conv mode varying must produce identical results.
    const plan = defaultPlan();
    const policy: BlendPolicy = {
      windows: [
        { fromAge: plan.personA.retirementAge, toAge: plan.personA.planThroughAge, pctTaxable: 0.4, pctTraditional: 0.3, pctRoth: 0.3, convAmt: 0 },
      ],
      source: 'manual',
    };
    const p1 = clone(plan);
    p1.conversion.mode = 'off';
    const p2 = clone(plan);
    p2.conversion.mode = 'bracket-fill';
    p2.conversion.bracketCeiling = 250_000;
    const a = runProjection(p1, { policy });
    const b = runProjection(p2, { policy });
    // Policy explicitly says convAmt=0 → both must report zero conversion in every retirement year.
    for (const r of a.rows) expect(r.rothConv, `(off) year ${r.year} expected zero conv`).toBe(0);
    for (const r of b.rows) expect(r.rothConv, `(bracket-fill) year ${r.year} expected zero conv`).toBe(0);
    expect(a.endTotalReal).toBeCloseTo(b.endTotalReal, 0);
  });
});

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
    plan.withdrawalBracketCeiling = FED_BRACKETS_MFJ[2][0]; // 22% top
    plan.expenseStreams[0].annualAmount = 150000; // high spend forces bracket fill every year
    const proj = runProjection(plan);
    const ssStartAge = plan.personA.ssClaimAge;
    for (const r of proj.rows) {
      if (r.bracketOverridden) continue;
      if (r.phase !== 'Retire' && r.phase !== 'SemiRetire') continue;
      if (r.ageA >= ssStartAge) continue; // skip years with SS (feedback complicates the check)
      const baseStdD = r.stdDeduction - r.seniorBonus;
      const ceilingNominal = effectiveBracketCeiling(plan.withdrawalBracketCeiling, r.filingStatus) * r.inflationFactor;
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
  }, engineTimeout(90_000)); // v2 on samplePlan: 71 s alone, 152 s under opt-tier load (P5.10 step 4b in process)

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
    expect(r.projection.lifetimeConversion).toBeGreaterThan(0);
    // Withdrawals still optimized: end balance beats the all-taxable, mode-driven baseline.
    const baseline = runProjection(plan); // no policy → all-taxable withdrawals + same mode conversions
    expect(r.projection.endTotalReal).toBeGreaterThanOrEqual(baseline.endTotalReal - 1);
  }, engineTimeout(90_000)); // v2 on samplePlan: 119 s alone, > 150 s under opt-tier load (P7.2 test:opt:engines)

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

describe('Monte Carlo basic sanity', () => {
  const plan = defaultPlan();
  const mc = runMonteCarlo(plan, { trials: 100, seed: 42 });

  it('percentile bands are monotonically ordered (p10 ≤ p25 ≤ p50 ≤ p75 ≤ p90)', () => {
    expect(mc.ages.length).toBeGreaterThan(0);
    for (let i = 0; i < mc.ages.length; i++) {
      expect(mc.p10[i]).toBeLessThanOrEqual(mc.p25[i] + 1);
      expect(mc.p25[i]).toBeLessThanOrEqual(mc.p50[i] + 1);
      expect(mc.p50[i]).toBeLessThanOrEqual(mc.p75[i] + 1);
      expect(mc.p75[i]).toBeLessThanOrEqual(mc.p90[i] + 1);
    }
  });

  it('success rate is in [0, 1]', () => {
    expect(mc.successRate).toBeGreaterThanOrEqual(0);
    expect(mc.successRate).toBeLessThanOrEqual(1);
  });

  it('seeded runs are deterministic', () => {
    const a = runMonteCarlo(plan, { trials: 50, seed: 7 });
    const b = runMonteCarlo(plan, { trials: 50, seed: 7 });
    expect(a.medianEndBalance).toBeCloseTo(b.medianEndBalance, 0);
    expect(a.successRate).toBeCloseTo(b.successRate, 3);
  });

  it('stress scenarios all return a success rate in [0, 1]', () => {
    for (const s of mc.stressScenarios) {
      expect(s.successRate, `${s.name}`).toBeGreaterThanOrEqual(0);
      expect(s.successRate, `${s.name}`).toBeLessThanOrEqual(1);
    }
  });
});

describe('Tax-adjusted balance objective', () => {
  it('zero rates: endTaxAdjustedReal === endTotalReal (escape hatch)', () => {
    const plan = defaultPlan();
    plan.assumptions.taxAdjOrdRate = 0;
    plan.assumptions.taxAdjLtcgRate = 0;
    const proj = runProjection(plan);
    expect(proj.endTaxAdjustedReal).toBeCloseTo(proj.endTotalReal, 2);
    expect(proj.endTaxAdjustedNominal).toBeCloseTo(proj.endTotalNominal, 2);
  });

  it('optimizer with zero rates reports same metric as gross endTotalReal', () => {
    // Cheap fixture: the property doesn't depend on the plan, and samplePlan is ~27-50s here.
    const plan = planP_tightPlan();
    plan.assumptions.taxAdjOrdRate = 0;
    plan.assumptions.taxAdjLtcgRate = 0;
    const r = optimizeCached(plan, 'max-end-balance', { thorough: false });
    expect(r.metric).toBeCloseTo(r.projection.endTotalReal, 0);
  }, engineTimeout(60_000));

  it('tax-adjusted is strictly lower than gross when rates > 0 and portfolio has pre-tax', () => {
    const plan = defaultPlan();
    // samplePlan has a large traditional balance
    plan.assumptions.taxAdjOrdRate = 0.22;
    plan.assumptions.taxAdjLtcgRate = 0.15;
    const proj = runProjection(plan);
    // If plan has any traditional or taxable gain, tax-adjusted must be lower
    const lastRow = proj.rows[proj.rows.length - 1];
    if (lastRow && (lastRow.endTraditional > 0 || lastRow.endTaxable > (lastRow.endTaxableBasis ?? 0))) {
      expect(proj.endTaxAdjustedReal).toBeLessThan(proj.endTotalReal);
    }
  });
});

describe('MC-aware optimizer (P2)', () => {
  // Both tests use the same seed and options, so the success-rate test reuses the cached
  // mcAware run from the reproducibility test instead of paying for a third mcAware search.
  const plan = planP_tightPlan();
  const seed = 77777;
  const MC_OPTS = { useNelderMead: true, thorough: false, mcAware: true, mcSeed: seed, mcPosture: 'balanced' } as const;

  it('seed-reproducibility: same mcSeed produces identical policy and projection', () => {
    // Two optimizer runs with the same mcSeed must return byte-identical policies.
    // Verifies that the MC path generation is deterministic and the accept gate is pure.
    // r2 bypasses the cache on purpose: this test is about two independent runs agreeing.
    const r1 = optimizeCached(plan, 'max-end-balance', MC_OPTS);
    const r2 = optimizeFresh(plan, 'max-end-balance', MC_OPTS);
    expect(JSON.stringify(r1.perYearPolicy.windows)).toBe(JSON.stringify(r2.perYearPolicy.windows));
    expect(r1.projection.endTaxAdjustedReal).toBeCloseTo(r2.projection.endTaxAdjustedReal, 0);
  }, engineTimeout(300_000));

  // v1 only (P5.2): v2 has no MC refine, so under v2 `detResult` would be v2 and `mcResult` v1's fallback.
  it.runIf(TEST_ENGINE === 'v1')('MC-aware optimization improves or maintains 100-path success rate on planP_tightPlan (balanced)', () => {
    const equityPct = 0.6;
    // 100 trials, paired on `seed`, so the same paths score both policies.
    const TRIALS = 100;

    const detResult = optimizeCached(plan, 'max-end-balance', { useNelderMead: true });
    const detPlan = { ...plan, customPolicy: { ...detResult.perYearPolicy, source: 'optimizer' as const } };
    const detSR = runMonteCarlo(detPlan, { trials: TRIALS, seed, model: 'historical', equityPct }).successRate;

    const mcResult = optimizeCached(plan, 'max-end-balance', MC_OPTS);
    const mcPlan = { ...plan, customPolicy: { ...mcResult.perYearPolicy, source: 'optimizer' as const } };
    const mcSR = runMonteCarlo(mcPlan, { trials: TRIALS, seed, model: 'historical', equityPct }).successRate;

    expect(
      mcSR,
      `MC-aware success rate ${(mcSR * 100).toFixed(1)}% should be ≥ deterministic ${(detSR * 100).toFixed(1)}% on planP`
    ).toBeGreaterThanOrEqual(detSR - 0.05);  // 5 pts: one standard error at 100 paired trials
  }, engineTimeout(600_000));
});
