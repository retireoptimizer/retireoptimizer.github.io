import { createHash } from 'node:crypto';
import type { Plan } from '../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../blendPolicy';
import { validatePolicy } from '../blendPolicy';
import { runProjection } from '../projection';
import { drawsEarly } from '../earlyWithdrawal';
import { householdPlanThroughAgeA } from '../planInputKey';
import { REC_GOALS, type UserGoal } from '../recommender';
import { applyResultToPlan } from '../applyOptimizerResult';
import type { OptimizeResult } from '../optimizer';
import { effectiveMarginalRates, expandPerYear } from './verifier/audit';
import { verifyResult, type VerifyOptions, type VerifyResult } from './verifier/verify';
import type { ScorecardEngine } from './engines';
import type { Run } from './scenarios';

/** Per-run scorecard record (redesign-plan §4.3). JSON-serializable; every money figure is
 *  today's $. A field that does not apply to the run is null. */
export interface RunRecord {
  runId: string;
  scenarioId: string;
  goal: UserGoal;
  tags: string[];
  engine: string;
  /** Cache key: engine code hash + plan + goal + SCORECARD_VERSION. Null when not cacheable. */
  key: string | null;
  error: string | null;

  // Outcome
  metric: number;
  ranOut: boolean;
  spend: number | null;
  age: number | null;
  endValue: number;
  legacyTarget: number;

  // Optimality (independent verifier)
  verify: VerifyResult | null;

  // Stability: engine re-run on nudged inputs
  stability: Record<string, { dMetric: number; dist: number; ranOut: boolean }> | null;

  // Start independence (G6): the engine re-run from each independent start
  starts?: Array<{ id: string; headline: number; metric: number; policyHash: string; seconds: number }> | null;

  // Determinism / idempotence
  deterministic: boolean | null;
  idempotent: boolean | null;
  policyHash: string;

  // Cost
  evaluations: number;
  seconds: number;

  // Contracts: list of failed checks (empty = all pass)
  contractFailures: string[];

  // Presentation
  conversionYears: number;
  tvPreTax: number;
  tvConversion: number;
  conversionsDisabled: boolean;
  conversionBenefit: number | null;

  /** Per-year schedule of the shipped result, today's $, for the HTML report. `up`/`down` are the
   *  measured marginal cost of $1K more / less ordinary income (federal + state + ACA + IRMAA). */
  years: YearRow[];

  /** The shipped policy windows (`result.policy.windows`, convAmt as shipped) and the no-conversion
   *  baseline windows (`result.conversionBaselinePolicy`), so a record can be re-projected exactly
   *  (`applyResultToPlan`). Absent on records scored before 2026-12-04 until `--backfill-policy`. */
  policy?: BlendWindow[];
  baselinePolicy?: BlendWindow[];
  /** `--backfill-policy` re-ran the engine and its policy hash differed from the record's: not attached. */
  policyBackfill?: 'hash-mismatch';

  /** Engine-specific diagnostics (ScorecardEngine.info), e.g. crude's budget-capped seed count. */
  info?: Record<string, number>;
}

export interface YearRow {
  age: number; wdTax: number; wdTrd: number; wdRth: number; rmd: number; conv: number;
  ordIncome: number; fedTax: number; stateTax: number; irmaa: number; aca: number;
  up: number | null; down: number | null;
}

/** Bump when a metric's definition changes, so cached records are recomputed. */
export const SCORECARD_VERSION = 1;

export interface ScoreOptions {
  verify?: VerifyOptions | false;
  /** Input nudges to re-run; default all. */
  stability?: Array<keyof typeof NUDGES> | false;
  /** Re-run from the engine's independent starts (G6). */
  starts?: boolean;
  determinism?: boolean;
  idempotence?: boolean;
}

const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);

export const NUDGES = {
  'spend×0.995': (p: Plan) => scaleSpend(p, 0.995),
  'spend×1.005': (p: Plan) => scaleSpend(p, 1.005),
  'ret−0.25pt': (p: Plan) => shiftReturns(p, -0.0025),
  'ret+0.25pt': (p: Plan) => shiftReturns(p, 0.0025),
} as const;

function scaleSpend(p: Plan, s: number): Plan {
  return { ...p, expenseStreams: p.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * s })) };
}
function shiftReturns(p: Plan, d: number): Plan {
  const a = p.assumptions;
  return { ...p, assumptions: { ...a, taxableReturn: a.taxableReturn + d, tradReturn: a.tradReturn + d, rothReturn: a.rothReturn + d } };
}

/** The shipped policy as one window per age on the plan it applies to. */
function shippedWindows(plan: Plan, r: OptimizeResult): { applied: Plan; windows: BlendWindow[] } {
  const applied = applyResultToPlan(plan, r);
  const windows = expandPerYear(applied.customPolicy as BlendPolicy, applied.personA.retirementAge, householdPlanThroughAgeA(applied));
  return { applied, windows };
}

export const policyHash = (r: OptimizeResult) => sha(JSON.stringify(r.perYearPolicy.windows));

/** Mean per-year distance over the ages both policies cover: |Δ pre-tax share| + |Δ conversion|/$50K
 *  (the Phase 1 study's definition). */
export function policyDistance(pa: Plan, ra: OptimizeResult, pb: Plan, rb: OptimizeResult): number {
  const a = shippedWindows(pa, ra), b = shippedWindows(pb, rb);
  const byAge = (ws: BlendWindow[]) => new Map(ws.map((w) => [w.fromAge, w]));
  const ma = byAge(a.windows), mb = byAge(b.windows);
  let d = 0, n = 0;
  for (const [age, x] of ma) {
    const y = mb.get(age);
    if (!y) continue;
    d += Math.abs(x.pctTraditional - y.pctTraditional) + Math.abs((x.convAmt ?? 0) - (y.convAmt ?? 0)) / 50000;
    n++;
  }
  return n ? d / n : 0;
}

/** Result-integrity checks (redesign-plan §8.2 G-C). Returns the names of failed checks. */
export function contractFailures(plan: Plan, r: OptimizeResult): string[] {
  const fails: string[] = [];
  const { applied, windows } = shippedWindows(plan, r);
  const re = runProjection(applied);
  const close = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol;

  if (!close(re.endTaxAdjustedReal, r.projection.endTaxAdjustedReal) || re.rows.length !== r.projection.rows.length) fails.push('round-trip');
  if (!close(REC_GOALS['max-end'].score(r.projection), r.metric)) fails.push('metric≠score(projection)');
  if (validatePolicy(r.policy).length > 0) fails.push('policy-sums');
  const retireAge = applied.personA.retirementAge, planTo = householdPlanThroughAgeA(applied);
  if (windows.length !== planTo - retireAge + 1) fails.push('policy-coverage');
  const owns = applied.conversion.optimize ?? true;
  if (!owns && !r.conversionsDisabled && r.policy.windows.some((w) => w.convAmt != null)) fails.push('mode-owned-conversion-written');
  if (owns && r.projection.rows.some((x) => x.rothConv > 1 && x.wdRth > 1)) fails.push('round-trip-conversion');
  if (r.conversionsDisabled && r.projection.lifetimeConversion > 1) fails.push('disabled-but-converts');
  // Pre-59½ rule (P7.0, §0.7 2026-11-30): every goal, unless the plan allows early withdrawals; the
  // engine's own per-person test (pre-tax from an under-59½ owner, Roth beyond the entered basis).
  if (!applied.allowEarlyWithdrawals && r.projection.rows.some(drawsEarly)) fails.push('pre-59-pre-tax');
  if (r.goal === 'max-sustainable-spending') {
    const legacy = applied.assumptions.legacyTargetTaxAdjReal ?? 0;
    if (r.ranOut) fails.push('spend-ran-out');
    if (r.projection.endTaxAdjustedReal < legacy - 1) fails.push('legacy-missed');
  }
  return fails;
}

const totalVariation = (xs: number[]) => xs.slice(1).reduce((s, x, i) => s + Math.abs(x - xs[i]), 0);

function presentation(plan: Plan, r: OptimizeResult) {
  const { windows } = shippedWindows(plan, r);
  return {
    conversionYears: r.projection.rows.filter((x) => x.rothConv > 1).length,
    tvPreTax: totalVariation(windows.map((w) => w.pctTraditional)),
    tvConversion: totalVariation(windows.map((w) => w.convAmt ?? 0)),
    conversionsDisabled: r.conversionsDisabled === true,
    conversionBenefit: r.conversionBaselineMetric != null ? r.metric - r.conversionBaselineMetric : null,
  };
}

function yearRows(plan: Plan, r: OptimizeResult): YearRow[] {
  const { applied } = shippedWindows(plan, r);
  const rates = effectiveMarginalRates(applied, applied.customPolicy as BlendPolicy);
  const rd = (x: number, f: number) => Math.round(x / f);
  return r.projection.rows.filter((x) => x.ageA >= applied.personA.retirementAge).map((x) => {
    const f = x.inflationFactor, m = rates.get(x.ageA);
    return {
      age: x.ageA, wdTax: rd(x.wdTax, f), wdTrd: rd(x.wdTrd, f), wdRth: rd(x.wdRth, f), rmd: rd(x.rmd, f),
      conv: rd(x.rothConv, f), ordIncome: rd(x.ordIncome, f), fedTax: rd(x.fedTax, f), stateTax: rd(x.stateTaxAmt, f),
      irmaa: rd(x.irmaa, f), aca: rd(x.acaPremium, f),
      up: m?.up != null ? Math.round(m.up * 1000) / 1000 : null, down: m?.down != null ? Math.round(m.down * 1000) / 1000 : null,
    };
  });
}

/** The record's `policy` / `baselinePolicy` fields from a result. */
export function shippedPolicy(r: OptimizeResult): Pick<RunRecord, 'policy' | 'baselinePolicy'> {
  return {
    policy: r.policy.windows,
    ...(r.conversionBaselinePolicy ? { baselinePolicy: r.conversionBaselinePolicy.windows } : {}),
  };
}

/** `--backfill-policy`: attach `policy` to a record scored without it by re-running the engine once
 *  (no verify / stability / starts). Both engines are deterministic, so the re-run is the stored result
 *  when its policy hash matches; otherwise the record is marked and left as it was. */
export function backfillPolicy(rec: RunRecord, run: Run, engine: ScorecardEngine): RunRecord {
  if (rec.policy || rec.error) return rec;
  const r = engine.optimize(run.scenario.plan(), run.goal);
  return policyHash(r) === rec.policyHash ? { ...rec, ...shippedPolicy(r) } : { ...rec, policyBackfill: 'hash-mismatch' };
}

const sameResult = (a: OptimizeResult, b: OptimizeResult) => policyHash(a) === policyHash(b) && a.metric === b.metric && a.evaluations === b.evaluations;

export function recordKey(engine: ScorecardEngine, plan: Plan, goal: UserGoal): string | null {
  return engine.codeHash ? sha([engine.codeHash(), SCORECARD_VERSION, goal, JSON.stringify(plan)].join('|')) : null;
}

export function scoreRun(run: Run, engine: ScorecardEngine, opts: ScoreOptions = {}): RunRecord {
  const plan = run.scenario.plan();
  const base: Pick<RunRecord, 'runId' | 'scenarioId' | 'goal' | 'tags' | 'engine' | 'key'> = {
    runId: `${run.scenario.id} · ${run.goal}`, scenarioId: run.scenario.id, goal: run.goal, tags: run.scenario.tags,
    engine: engine.id, key: recordKey(engine, plan, run.goal),
  };
  let r: OptimizeResult;
  const t0 = performance.now();
  try {
    r = engine.optimize(plan, run.goal);
  } catch (e) {
    return {
      ...base, error: String(e), metric: NaN, ranOut: true, spend: null, age: null, endValue: NaN, legacyTarget: 0,
      verify: null, stability: null, deterministic: null, idempotent: null, policyHash: '', evaluations: 0,
      seconds: (performance.now() - t0) / 1000, contractFailures: ['threw'], conversionYears: 0, tvPreTax: 0,
      tvConversion: 0, conversionsDisabled: false, conversionBenefit: null, years: [],
    };
  }
  const seconds = (performance.now() - t0) / 1000;

  const verify = opts.verify === false ? null : verifyResult(plan, r, opts.verify ?? {});

  let stability: RunRecord['stability'] = null;
  if (opts.stability !== false) {
    stability = {};
    for (const k of opts.stability ?? (Object.keys(NUDGES) as Array<keyof typeof NUDGES>)) {
      const p = NUDGES[k](plan);
      const rn = engine.optimize(p, run.goal);
      stability[k] = { dMetric: headline(rn) - headline(r), dist: policyDistance(plan, r, p, rn), ranOut: rn.ranOut };
    }
  }

  let starts: RunRecord['starts'] = null;
  if (opts.starts && engine.startRuns) {
    const ts = performance.now();
    starts = engine.startRuns(plan, run.goal).map(({ id, result }) =>
      ({ id, headline: headline(result), metric: result.metric, policyHash: policyHash(result), seconds: 0 }));
    const each = (performance.now() - ts) / 1000 / Math.max(1, starts.length);
    for (const s of starts) s.seconds = each;
  }

  const deterministic = opts.determinism ? sameResult(r, engine.optimize(plan, run.goal)) : null;
  let idempotent: boolean | null = null;
  if (opts.idempotence) {
    const again = engine.optimize(applyResultToPlan(plan, r), run.goal);
    idempotent = Math.abs(headline(again) - headline(r)) < 1 && policyHash(again) === policyHash(r);
  }

  return {
    ...base,
    error: null,
    metric: r.metric,
    ranOut: r.ranOut,
    spend: r.recommendedAnnualSpend ?? null,
    age: r.solvedRetirementAge ?? null,
    endValue: r.projection.endTaxAdjustedReal,
    legacyTarget: plan.assumptions.legacyTargetTaxAdjReal ?? 0,
    verify,
    stability,
    starts,
    deterministic,
    idempotent,
    policyHash: policyHash(r),
    evaluations: r.evaluations,
    seconds,
    contractFailures: contractFailures(plan, r),
    ...presentation(plan, r),
    years: yearRows(plan, r),
    ...shippedPolicy(r),
    ...(engine.info ? { info: engine.info(r) } : {}),
  };
}

/** The goal's own headline number: spend for Max Spending, −age for Earliest Retire (so "higher is
 *  better" holds for every goal), else the end-balance metric. */
export function headline(r: Pick<OptimizeResult, 'goal' | 'metric' | 'recommendedAnnualSpend' | 'solvedRetirementAge'>): number {
  if (r.goal === 'max-sustainable-spending') return r.recommendedAnnualSpend ?? NaN;
  if (r.goal === 'min-retirement-age') return -(r.solvedRetirementAge ?? NaN);
  return r.metric;
}

