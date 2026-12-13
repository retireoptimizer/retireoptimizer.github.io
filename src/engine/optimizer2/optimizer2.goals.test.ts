import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import type { Plan } from '../../schemas/plan';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import { CONVERSION_MIN_GAIN, optimizeStrategy } from '../optimizer';
import { optimizerInput } from '../strategy/optimizerInput';
import { runProjection } from '../projection';
import { handPlan, yearlyPolicy } from '../__golden/lpFidelityCases';
import { amortizationEstimate, spendScale, spendTol } from './goals/spend';
import { loadHighs, setHighsLoader } from './propose/lp/solve';
import { nodeHighsLoader } from './propose/lp/highsNode';
import { crudeReference } from './propose/lp/passes';
import { spendPasses } from './propose/lp/spendPasses';
import { maxSpend, type MaxSpendOptions } from './goals/maxSpend';
import { applyResultToPlan } from '../applyOptimizerResult';
import { v2Optimize, v2Setup, type V2Result } from '../__scorecard__/v2';
import { verifyResult } from '../__scorecard__/verifier/verify';
import { contractFailures } from '../__scorecard__/metrics';
import { lockHolds } from './core/solve';
import { earliestRetire } from './goals/earliestRetire';
import { earlyLockAge } from '../earlyWithdrawal';
import { canonicalize } from './canonicalize';
import { maxEnd } from './goals/maxEnd';

/** v2 goals (P4.1–P4.3), opt tier. */

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
  await v2Setup();
});

const live = (id: string): Plan => fullScenarios().find((s) => s.id === id)!.plan();
/** P4.4: every certificate field finite, the gap and spread non-negative, the floor beaten up to the
 *  canonicalize budget ($250). */
function saneCertificate(r: V2Result) {
  const c = r.certificate;
  for (const v of [c.gapBound, c.inversions, c.floorMargin, c.seedSpread]) expect(Number.isFinite(v)).toBe(true);
  expect(c.gapBound).toBeGreaterThanOrEqual(0);
  expect(c.seedSpread).toBeGreaterThanOrEqual(0);
  expect(Number.isInteger(c.inversions)).toBe(true);
  if (!r.ranOut) expect(c.floorMargin).toBeLessThanOrEqual(250);
  if (c.lpBound != null) expect(Number.isFinite(c.lpBound)).toBe(true);
}
/** v1's recorded core Max Spending results (P0.10). */
const V1_CORE: Array<{ scenarioId: string; goal: string; spend: number | null }> =
  JSON.parse(readFileSync('docs/optimizer-confidence/scorecard/v1-core.json', 'utf8'));
const v1Spend = (id: string): number => V1_CORE.find((r) => r.scenarioId === id && r.goal === 'max-sustainable-spending')!.spend!;

/** v1's opening level, read from its first progress message and stopped right there. */
function v1AmortizationLevel(plan: Plan): number {
  const STOP = new Error('stop');
  let msg = '';
  try {
    optimizeStrategy(plan, 'max-sustainable-spending', { onProgress: (_f, m) => { msg = m ?? ''; throw STOP; } });
  } catch (e) {
    if (e !== STOP) throw e;
  }
  const m = /^Testing \$([\d,]+)\/yr \(amortization seed\)/.exec(msg);
  if (!m) throw new Error(`unexpected first message: ${msg}`);
  return Number(m[1].replace(/,/g, ''));
}

describe('Max Spending', { timeout: 300_000 }, () => {
  it('amortization estimate matches v1 (no customPolicy: legacy, HSA, TIPS, QCD, zero-expense)', () => {
    const ids = ['D', 'O-owned', 'P', 'R', 'M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned',
      'M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned', 'M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned'];
    const plans = ids.map(live);
    plans.push({ ...live('D'), expenseStreams: [] });
    for (const p of plans) {
      expect(p.customPolicy).toBeUndefined();
      const legacy = p.assumptions.legacyTargetTaxAdjReal ?? 0;
      expect(Math.round(amortizationEstimate(optimizerInput(p), legacy))).toBe(v1AmortizationLevel(p));
    }
  });

  it('LP spend passes from the amortization level: converge, engine-scored, near v1 (D)', () => {
    const plan = optimizerInput(live('D'));
    const { scaleTo } = spendScale(plan);
    const r = spendPasses(highs, scaleTo, { spend: amortizationEstimate(plan), policy: crudeReference(plan) }, 0);
    expect(r.stop).toBe('converged');
    for (const c of r.candidates) {
      const proj = runProjection(scaleTo(c.spend), { policy: c.policy });
      expect(proj.endTaxAdjustedReal).toBe(c.proj.endTaxAdjustedReal);
      expect(c.feasible).toBe(!proj.ranOut && proj.endTaxAdjustedReal >= 0);
    }
    expect(r.candidates[r.candidates.length - 1].spend).toBeGreaterThan(v1Spend('D') * 0.99);
  });

  it('LP spend passes on a hand plan with a legacy target: converge, the engine lands near the floor', () => {
    const plan = handPlan({ age: 66, years: 7, ss: 30_000, spend: 60_000, traditional: 600_000, roth: 100_000 });
    const policy = yearlyPolicy(66, [0, 0, 0, 0, 0, 0, 0], [0.3, 0.5, 0.2]);
    const legacy = runProjection(plan, { policy }).endTaxAdjustedReal * 0.5;
    const { scaleTo } = spendScale(plan);
    const r = spendPasses(highs, scaleTo, { spend: 60_000, policy }, legacy);
    expect(r.stop).toBe('converged');
    expect(r.candidates.length).toBe(r.passes.length);
    const last = r.passes[r.passes.length - 1];
    expect(Math.abs(last.proposed - last.at)).toBeLessThan(spendTol(last.proposed));
    expect(r.passes[0].proposed).toBeGreaterThan(60_000);
    // The model holds the legacy row tight.
    expect(Math.abs(last.margin)).toBeLessThan(0.01 * legacy);
  });
});

/** Small budgets for the tests about structure (headlines, fallbacks, determinism), not quality. */
const SMALL: MaxSpendOptions = { solve: { seedBudget: 1000, gridBudget: 500, lpBudget: 500 }, probeBudget: 500, finalBudget: 1000 };

describe('Max Spending (goals/maxSpend)', { timeout: 900_000 }, () => {
  const results = new Map<string, V2Result>();
  const full = (id: string): V2Result => {
    if (!results.has(id)) results.set(id, v2Optimize(live(id), 'max-sustainable-spending'));
    return results.get(id)!;
  };
  /** v1's spend on today's engine where the recorded one (`v1-core.json`) predates the pre-59½ penalty
   *  (P7.0): D's recorded $94,472 drew pre-tax at 45–58 for free; re-run 2026-11-30 (`optimizeStrategy`,
   *  pinned date) it pays $21.7K of penalties there. §0.5 keeps the loss vs the old record. */
  const V1_TODAY: Record<string, number> = { D: 93260.372816258 };

  it('D under avoid: no early draw, contracts clean', () => {
    const p = live('D');
    const r = full('D');
    for (const x of r.projection.rows) expect(x.earlyWdPenalty).toBe(0);
    expect(r.ranOut).toBe(false);
    expect(contractFailures(p, r)).toEqual([]);
  });

  for (const id of ['D', 'O-owned', 'P']) {
    it(`${id}: G2 vs v1, achieved by the applied plan, s + tol infeasible for the verifier`, () => {
      const p = live(id);
      const r = full(id);
      const v1 = V1_TODAY[id] ?? v1Spend(id);
      const spend = r.recommendedAnnualSpend!;
      expect(spend).toBeGreaterThanOrEqual(v1 - Math.max(500, 0.0025 * v1));
      expect(r.ranOut).toBe(false);
      expect(r.metric).toBeGreaterThanOrEqual(0);
      expect(r.solvedSpendingMultiplier).toBeCloseTo(spend / p.expenseStreams.reduce((a, e) => a + e.annualAmount, 0), 9);
      expect(r.headline).toBe(`$${Math.round(spend).toLocaleString()}/yr (today's $)`);
      expect(r.headlineLabel).toBe(`Max sustainable spending — ${Math.round(r.solvedSpendingMultiplier! * 100)}% of current plan`);
      // The app's apply step reproduces the scored plan.
      const applied = runProjection(applyResultToPlan(p, r));
      expect(applied.ranOut).toBe(false);
      expect(applied.endTaxAdjustedReal).toBeCloseTo(r.metric, 4);
      const v = verifyResult(p, r, { perturbations: 0 });
      expect(v.boundary?.feasible).toBe(false);
      expect(contractFailures(p, r)).toEqual([]);
      saneCertificate(r);
      expect(r.certificate.lpBound).toBeUndefined();
    });
  }

  it('legacy target: met, with v1\'s headline strings', () => {
    const p = optimizerInput(live('M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned'));
    const legacy = p.assumptions.legacyTargetTaxAdjReal!;
    expect(legacy).toBeGreaterThan(0);
    const m = maxSpend(p, { ...SMALL, highs });
    expect(m.feasible).toBe(true);
    expect(m.proj.ranOut).toBe(false);
    expect(m.proj.endTaxAdjustedReal).toBeGreaterThanOrEqual(legacy);
    expect(m.achievedLegacyTaxAdjReal).toBe(m.proj.endTaxAdjustedReal);
    expect(m.legacyTargetTaxAdjReal).toBe(legacy);
    const usd = (n: number) => '$' + Math.round(n).toLocaleString();
    expect(m.headline).toBe(`${usd(m.spend)}/yr (today's $) · leaves ${usd(m.proj.endTaxAdjustedReal)} after tax`);
    expect(m.headlineLabel).toBe(`Max sustainable spending leaving ${usd(legacy)} after tax (target ${usd(legacy)})`);
    expect(runProjection(m.evalPlan, { policy: { windows: m.windows, source: 'optimizer' } }).endTaxAdjustedReal).toBe(m.proj.endTaxAdjustedReal);
    // Canonical (P4.3): a second pass changes nothing and the spend stays feasible.
    const again = canonicalize(m.evalPlan, m.windows, { legacy });
    expect(again.windows).toEqual(m.windows);
    expect(again.loss).toBe(0);
  });

  it('zero-expense plan: the proxy stream carries the spend, multiplier NaN', () => {
    const p = optimizerInput({ ...live('P'), expenseStreams: [] });
    const m = maxSpend(p, { ...SMALL, highs });
    expect(m.feasible).toBe(true);
    expect(m.spend).toBeGreaterThan(10_000);
    expect(Number.isNaN(m.multiplier)).toBe(true);
    expect(m.evalPlan.expenseStreams.map((e) => [e.id, e.annualAmount])).toEqual([['__amort_proxy__', m.spend]]);
    expect(m.headline).toBe(`$${Math.round(m.spend).toLocaleString()}/yr (today's $)`);
    expect(m.headlineLabel).toBe('Max sustainable spending');
  });

  it('unreachable legacy: 50% of the amortization level, v1\'s fallback headlines', () => {
    const base = optimizerInput(live('P'));
    const p = { ...base, assumptions: { ...base.assumptions, legacyTargetTaxAdjReal: 1e9 } };
    const m = maxSpend(p, { ...SMALL, highs });
    expect(m.feasible).toBe(false);
    expect(m.source).toBe('fallback');
    expect(m.spend).toBeCloseTo(0.5 * amortizationEstimate(p, 1e9), 9);
    expect(m.headline).toMatch(/^Cannot leave \$1,000,000,000 after tax — best achievable is \$[\d,]+$/);
    expect(m.headlineLabel).toBe('Max sustainable spending — legacy target unreachable');
    expect(m.legacyTargetTaxAdjReal).toBe(1e9);
    expect(m.lp.stop).toBe('noProposal');
  });

  it('floor restart: a seed-stage policy with more room at lo restarts the push and passes G2 (P4.6)', () => {
    // An optimizer-owned plan: the bracket-fill cap (conversion-cap C1) moved the mode-owned one this
    // used (M-couple-balanced-…-CA-hsa-L0-modeOwned), whose restart no longer finds a feasible guard.
    const id = 'M-single-tradHeavy-rretired-ss70-high-CUSTOM-pension-L25pct-owned';
    const v1 = (JSON.parse(readFileSync('docs/optimizer-confidence/scorecard/v1-full.json', 'utf8')) as typeof V1_CORE)
      .find((r) => r.scenarioId === id && r.goal === 'max-sustainable-spending')!.spend!;
    // Default budgets no longer reach the restart on the corpus (P7.0 engine, all 89 full-set runs
    // scanned 2026-11-30); weaker probes leave the bracket's policies behind the seed stage's.
    const m = maxSpend(optimizerInput(live(id)), { highs, probeBudget: 300, finalBudget: 1000 });
    // A bracket round ends on a failing guard, so a final improve right after one is the restart.
    const restart = m.probes.findIndex((p, i) => p.source === 'final' && i > 0 && m.probes[i - 1].source === 'guard' && !m.probes[i - 1].feasible);
    expect(restart).toBeGreaterThan(0);
    expect(m.probes.slice(restart + 1).some((p) => p.source === 'guard' && p.feasible)).toBe(true);
    expect(m.spend).toBeGreaterThanOrEqual(v1 - Math.max(500, 0.0025 * v1));
    expect(m.feasible).toBe(true);
  });

  it('deterministic: equal inputs, equal output', () => {
    const p = optimizerInput(live('P'));
    const a = maxSpend(p, { ...SMALL, highs }), b = maxSpend(p, { ...SMALL, highs });
    expect(b.spend).toBe(a.spend);
    expect(b.windows).toEqual(a.windows);
    expect(b.probes).toEqual(a.probes);
    expect(b.evaluations).toBe(a.evaluations);
  });
});

describe('Earliest Retire (goals/earliestRetire)', { timeout: 900_000 }, () => {
  /** v1's recorded full-set Earliest Retire results (P0.10). */
  const V1_FULL: Array<{ scenarioId: string; goal: string; age: number; metric: number; contractFailures: string[] }> =
    JSON.parse(readFileSync('docs/optimizer-confidence/scorecard/v1-full.json', 'utf8'));
  const v1Row = (id: string) => V1_FULL.find((r) => r.scenarioId === id && r.goal === 'min-retirement-age')!;
  const results = new Map<string, V2Result>();
  const run = (id: string): V2Result => {
    if (!results.has(id)) results.set(id, v2Optimize(live(id), 'min-retirement-age'));
    return results.get(id)!;
  };
  /** No early draw in any row, no pre-tax share in a fully locked year, and the applied plan reproduces it. */
  const holdsLock = (id: string, r: V2Result) => {
    const p = live(id);
    const lockAge = earlyLockAge(p)!;
    expect(r.ranOut).toBe(false);
    expect(lockHolds(r.projection, lockAge)).toBe(true);
    expect(r.policy.windows.filter((w) => w.fromAge < lockAge).every((w) => w.pctTraditional === 0)).toBe(true);
    expect(contractFailures(p, r)).not.toContain('pre-59-pre-tax');
    const applied = applyResultToPlan(p, r);
    expect(applied.personA.retirementAge).toBe(r.solvedRetirementAge);
    expect(runProjection(applied).endTaxAdjustedReal).toBeCloseTo(r.metric, 4);
  };

  const cases: Array<[string, string]> = [
    ['H', 'Earliest feasible retirement'],
    ['D', 'Earliest feasible retirement — age 41 floor reached'],
  ];
  for (const [id, label] of cases) {
    it(`${id}: G3 vs v1, the lock in every row, v1's label, age − 1 infeasible for the verifier`, () => {
      const r = run(id);
      const v1 = v1Row(id);
      expect(v1.contractFailures).not.toContain('pre-59-pre-tax');
      expect(r.solvedRetirementAge).toBeLessThanOrEqual(v1.age);
      if (r.solvedRetirementAge === v1.age) expect(r.metric).toBeGreaterThanOrEqual(v1.metric - 1);
      expect(r.headline).toBe(`Age ${r.solvedRetirementAge}`);
      expect(r.headlineLabel).toBe(label);
      holdsLock(id, r);
      expect(contractFailures(live(id), r)).toEqual([]);
      saneCertificate(r);
      if (!label.includes('floor')) expect(verifyResult(live(id), r, { perturbations: 0 }).boundary?.feasible).toBe(false);
    });
  }

  it('B: penalty-free label where v1\'s earlier age needs pre-59 pre-tax draws (G3 triage, §0.7)', () => {
    const r = run('B');
    const v1 = v1Row('B');
    expect(v1.contractFailures).toContain('pre-59-pre-tax');
    expect(r.solvedRetirementAge).toBeGreaterThan(v1.age);
    expect(r.headlineLabel).toBe('Earliest retirement on penalty-free assets');
    holdsLock('B', r);
  });

  it('owned conversions: no round-trip at the answer age (a lock-year round-trip proves nothing, P4.6)', () => {
    // The full scorecard's first P4.6 run shipped age 55 here (v1: 56) with round-trips at 56–57.
    const id = 'M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned';
    const r = run(id);
    holdsLock(id, r);
    expect(contractFailures(live(id), r)).toEqual([]);
  });

  it('start age infeasible: v1\'s fallback headline at the start age', () => {
    const r = run('L');
    expect(r.solvedRetirementAge).toBe(live('L').personA.retirementAge);
    expect(r.ranOut).toBe(true);
    expect(r.headline).toBe(`Age ${r.solvedRetirementAge} (current — earlier ages infeasible)`);
    expect(r.headlineLabel).toBe('Earliest feasible retirement');
    expect(contractFailures(live('L'), r)).not.toContain('pre-59-pre-tax');
  });

  it('deterministic: equal inputs, equal output', () => {
    const p = optimizerInput(live('H'));
    const o = { highs, solve: { seedBudget: 1000, gridBudget: 500, lpBudget: 500 }, probeBudget: 500 };
    const a = earliestRetire(p, o), b = earliestRetire(p, o);
    expect(b.age).toBe(a.age);
    expect(b.windows).toEqual(a.windows);
    expect(b.ages).toEqual(a.ages);
    expect(b.evaluations).toBe(a.evaluations);
    // Canonical at the answer age (P4.3): the lock holds and a second pass changes nothing.
    const lockAge = earlyLockAge(p)!;
    expect(lockHolds(a.proj, lockAge)).toBe(true);
    const again = canonicalize(a.evalPlan, a.windows, { lockAge });
    expect(again.windows).toEqual(a.windows);
    expect(again.loss).toBe(0);
  });
});

describe('Max End (goals/maxEnd: baseline, canonicalize, adoption guard)', { timeout: 900_000 }, () => {
  const results = new Map<string, V2Result>();
  const run = (id: string): V2Result => {
    if (!results.has(id)) results.set(id, v2Optimize(live(id), 'max-end-balance'));
    return results.get(id)!;
  };
  const roundTrips = (r: V2Result) => r.projection.rows.filter((x) => x.rothConv > 1 && x.wdRth > 1).length;

  // Everyone past 59½ (rothHeavy-rretired): v2's conversions beat its baseline by less than
  // CONVERSION_MIN_GAIN; T-owned and Z58 by more (Z58 since P7.0: its baseline cannot draw pre-tax at 58).
  const ROTH_RETIRED = 'M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned';
  for (const [id, disabled] of [[ROTH_RETIRED, true], ['Z58', false], ['T-owned', false]] as const) {
    it(`${id}: contracts clean, v1's guard on the canonical forms (conversionsDisabled ${disabled})`, () => {
      const p = live(id);
      const r = run(id);
      expect(contractFailures(p, r)).toEqual([]);
      expect(roundTrips(r)).toBe(0);
      expect(r.conversionsDisabled === true).toBe(disabled);
      const base = r.conversionBaselineMetric!;
      expect(base).toBeDefined();
      if (disabled) {
        expect(r.projection.lifetimeConversion).toBeLessThanOrEqual(1);
        expect(r.conversionBaselinePolicy).toBeUndefined();
        expect(r.metric).toBe(base);
      } else {
        expect(r.metric - base).toBeGreaterThan(CONVERSION_MIN_GAIN(base));
        expect(r.conversionBaselinePolicy?.windows.every((w) => w.convAmt == null)).toBe(true);
      }
      saneCertificate(r);
      // Z58 is in the LP's exact class: the bound is reported.
      if (id === 'Z58') expect(r.certificate.lpBound).toBeDefined();
      // The compacted policy the app stores reproduces the per-year one.
      expect(runProjection(applyResultToPlan(p, r)).endTaxAdjustedReal).toBeCloseTo(r.metric, 4);
    });
  }

  it('canonical: loss within the budget (net of forced round-trip removal), fixed point, deterministic', () => {
    const p = optimizerInput(live('Z58'));
    const small = { seedBudget: 1000, gridBudget: 500, lpBudget: 500 };
    const o = { highs, solve: small, baseline: small, warmBudget: 500 };
    const a = maxEnd(p, o), b = maxEnd(p, o);
    expect(b.windows).toEqual(a.windows);
    expect(b.score).toBe(a.score);
    expect(b.evaluations).toBe(a.evaluations);
    for (const c of [a.canon, a.canonBaseline!]) {
      expect(c.loss - c.roundTripCost).toBeLessThanOrEqual(c.budget);
      expect(c.capBound).toBe(false);
    }
    const again = canonicalize(a.evalPlan, a.windows);
    expect(again.windows).toEqual(a.windows);
    expect(again.loss).toBe(0);
  });
});

describe('progress over repeated searches (conversions "None": the owned search, then the plan as is)', { timeout: 900_000 }, () => {
  const SMALL = { seedBudget: 1000, gridBudget: 500, lpBudget: 500 };
  /** Every tick in [0, 1], never lower than the one before, the last 1. */
  const steady = (ticks: number[]) => {
    expect(ticks.length).toBeGreaterThan(10);
    expect(ticks.every((f, i) => f >= 0 && f <= 1 && (i === 0 || f >= ticks[i - 1]))).toBe(true);
    expect(ticks[ticks.length - 1]).toBe(1);
  };

  it('Earliest Retire: walks and solves never read lower', () => {
    const ticks: number[] = [];
    earliestRetire(optimizerInput(live('L')), { highs, solve: SMALL, probeBudget: 500, onProgress: (f) => ticks.push(f) });
    steady(ticks);
  });

  it('Max Spending: searches never read lower', () => {
    const ticks: number[] = [];
    maxSpend(optimizerInput(live('D')), { highs, solve: SMALL, onProgress: (f) => ticks.push(f) });
    steady(ticks);
  });
});
