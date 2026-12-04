/**
 * FROZEN VERIFIER — copy of src/engine/audit/optimalityAudit.ts taken at P0.6 (redesign-plan §4.4).
 *
 * The optimizer v2 improver reuses the audit's move ideas, so the scorecard judges results with
 * this frozen copy instead. Do not change it without review and an entry in redesign-plan §0.7:
 * weakening it would make every later "no regression" claim meaningless. Changes from the source:
 *   - the `shiftDeltas` option (the scorecard runs finer shifts than the audit default);
 *   - P7.0 (§0.7 2026-11-30): the pre-59 lock follows the plan's early-withdrawal option for every
 *     goal; `contractClean`'s lock test is the engine's per-person early-draw rows;
 *   - P5.5 (§0.7 2026-11-27): the policy is expanded from its earliest window (`policyStartAge`), so
 *     windows before person A retires (a spouse already retired) are scored and audited; and a move
 *     is adopted only when its projection keeps the contract (`contractClean`).
 */
import type { Plan } from '../../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult, type ProjectionRow } from '../../projection';
import { householdPlanThroughAgeA } from '../../planInputKey';
import { REC_GOALS } from '../../recommender';
import { federalPovertyLevel } from '../../aca';
import { applyResultToPlan } from '../../applyOptimizerResult';
import type { OptimizeResult } from '../../optimizer';
import {
  FED_BRACKETS_MFJ, FED_BRACKETS_SINGLE,
  LTCG_BRACKETS_MFJ, LTCG_BRACKETS_SINGLE,
  IRMAA_TIERS_MFJ, IRMAA_TIERS_SINGLE,
} from '../../taxConstants';

/**
 * Optimality audit: an independent check of a finished withdrawal + conversion policy.
 *
 * The optimizer's own consistency measure (measureOptimalityGap) compares the optimizer with itself,
 * so a blind spot shared by every start reads as 0% spread. The audit instead asks "can anyone beat
 * this policy?" using move families the optimizer's per-year grid does not represent:
 *
 *   anchor — land a year exactly on a tax kink (deduction, bracket tops, 0% LTCG top, IRMAA tier,
 *            ACA 400% FPL), by resizing that year's conversion or its pre-tax draw.
 *   shift  — move $δ of ordinary income from a year with a higher effective marginal rate to one
 *            with a lower rate, via conversions or via pre-tax draws (spending is unchanged).
 *   polish — fine single-year steps on conversion and withdrawal split.
 *
 * Every candidate is scored with the same objective the optimizer uses (REC_GOALS['max-end']:
 * endTaxAdjustedReal, depletion strictly worse), and only strict improvements above `minGain` are
 * accepted, with no smoothness tie-break. The audit never changes the plan, only the policy, so the
 * gap it reports is money the optimizer left inside its own search space.
 *
 * Mode-owned conversions (convAmt undefined) are left untouched: no conversion move is generated
 * for a window the optimizer does not own.
 */

export type AuditMoveKind = 'anchor' | 'shift' | 'polish';

export interface AuditMove {
  kind: AuditMoveKind;
  /** Ages (Person A) whose window the move changed. */
  ages: number[];
  description: string;
  /** Score improvement this move produced (today's $). */
  gain: number;
}

export interface BracketInversion {
  /** Year whose last dollar of ordinary income is taxed highest (its `down` rate). */
  highAge: number;
  highRate: number;
  /** Year where one more dollar costs the least (its `up` rate). */
  lowAge: number;
  lowRate: number;
}

export interface AuditOptions {
  /** Projection budget. The audit stops (converged=false) when it is spent. Default 20000. */
  maxEvaluations?: number;
  /** Smallest score gain (today's $) a move must deliver to be accepted. Default 1. */
  minGain?: number;
  /** Move families to run. Default all. */
  families?: AuditMoveKind[];
  /** Shift moves only pair years at most this far apart. Default Infinity. */
  maxShiftDistance?: number;
  /** Full rounds (anchor → shift → polish). Default 12. */
  maxRounds?: number;
  /** No move may raise the pre-tax share of any year before this age. Mirrors the Earliest Retire
   *  goal, which clamps pre-59 pre-tax draws to 0 to stay clear of the 10% early-withdrawal
   *  penalty (the engine does not charge it). Conversions stay allowed: they are penalty-free. */
  lockPreTaxBeforeAge?: number;
  /** Shift sizes (today's $), tried largest first. Default [20000, 5000, 1000]. */
  shiftDeltas?: number[];
}

export interface AuditResult {
  baseScore: number;
  auditedScore: number;
  /** auditedScore − baseScore (today's $). A lower bound on the true optimality gap. */
  gap: number;
  /** gap / |baseScore| × 100. */
  gapPct: number;
  baseRanOut: boolean;
  auditedRanOut: boolean;
  /** Gain per move family. */
  gainByKind: Record<AuditMoveKind, number>;
  moves: AuditMove[];
  /** The improved per-year policy and its projection. */
  policy: BlendPolicy;
  projection: ProjectionResult;
  /** Inversions in the policy as given, and after the audit. Diagnostic: an inversion is not
   *  necessarily a mistake (growth, RMDs and cliffs can justify one), but on a flat-return plan
   *  without cliffs each one is money on the table. */
  baseInversions: BracketInversion[];
  auditedInversions: BracketInversion[];
  evaluations: number;
  /** True when a full round found nothing; false when the budget or round cap stopped it. */
  converged: boolean;
}

const score = (p: ProjectionResult) => REC_GOALS['max-end'].score(p);

/** Expand a (possibly compacted) policy to one window per age, retireAge..planToAge.
 *  Ages no window covers get the optimizer's cold start (taxable-first, no conversion). */
export function expandPerYear(policy: BlendPolicy, retireAge: number, planToAge: number): BlendWindow[] {
  const out: BlendWindow[] = [];
  const ownsConv = policy.windows.some((w) => w.convAmt != null);
  for (let age = retireAge; age <= planToAge; age++) {
    const w = policy.windows.find((x) => age >= x.fromAge && age <= x.toAge);
    out.push(w
      ? { ...w, fromAge: age, toAge: age }
      : { fromAge: age, toAge: age, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: ownsConv ? 0 : undefined });
  }
  return out;
}

/** First age the policy covers: person A's retirement age, or an earlier window's age (the engine
 *  converts and draws once either person is retired). P5.5. */
export function policyStartAge(plan: Plan, policy: BlendPolicy): number {
  return Math.min(plan.personA.retirementAge, ...policy.windows.map((w) => w.fromAge));
}

/** The optimizer contract on a projection (copied from the scorecard's contract checks, not
 *  imported): no conversion and Roth draw in the same year when the policy owns conversions, and
 *  under the pre-59½ lock (`lockAge` finite: the plan avoids early withdrawals) no row draws money
 *  that pays the penalty (the engine's per-person `earlyWdPreTax` / `earlyWdRoth`, above $1). P5.5;
 *  P7.0 (§0.7 2026-11-30): the lock test was pre-tax before Person A's 59 (Earliest Retire only). */
export function contractClean(p: ProjectionResult, ownsConv: boolean, lockAge = -Infinity): boolean {
  const locked = lockAge > -Infinity;
  return !p.rows.some((r) => (ownsConv && r.rothConv > 1 && r.wdRth > 1) || (locked && (r.earlyWdPreTax > 1 || r.earlyWdRoth > 1)));
}

/** Size of the probe used to measure a year's marginal rate (today's $). */
const RATE_PROBE = 1000;

type Project = (windows: BlendWindow[]) => ProjectionResult;

/** Marginal cost of ordinary income in one year, measured both ways. At a kink they differ: a year
 *  filled exactly to the 12% top costs 22% on the next dollar (up) but saves only 12% on the last
 *  one (down). Shifting income from i to j pays when down(i) > up(j). */
export interface MarginalRates { up?: number; down?: number; }

/**
 * Measured marginal cost of ordinary income per retirement year, as a rate:
 * Δ(federal + state + ACA premium in that year, IRMAA two years later) / RATE_PROBE.
 *
 * row.marginalRate is only the bracket rate. It misses the Social Security torpedo (each $1 can
 * make $0.85 more of benefits taxable), ordinary income pushing gains out of the 0% LTCG band, the
 * ACA subsidy taper and IRMAA. The probe uses the year's conversion when the policy owns it, else a
 * pre-tax draw displacing Roth, then taxable. A direction with no lever is left undefined.
 */
function measureRates(windows: BlendWindow[], proj: ProjectionResult, startAge: number, project: Project): Map<number, MarginalRates> {
  const rates = new Map<number, MarginalRates>();
  const rowAt = (p: ProjectionResult, age: number) => p.rows.find((r) => r.ageA === age);
  const cost = (p: ProjectionResult, age: number) => {
    const r = rowAt(p, age), r2 = rowAt(p, age + 2);
    return (r ? (r.fedTax + r.stateTaxAmt + r.acaPremium) / r.inflationFactor : 0) + (r2 ? r2.irmaa / r2.inflationFactor : 0);
  };
  const base = new Map<number, number>();
  for (let i = 0; i < windows.length; i++) {
    const age = startAge + i;
    const r = rowAt(proj, age);
    if (!r) continue;
    base.set(age, cost(proj, age));
    const w = windows[i];
    const wd = r.wdTax + r.wdTrd + r.wdRth;
    const share = wd >= 1 ? (RATE_PROBE * r.inflationFactor) / wd : 0;
    const lever = (sign: 1 | -1): BlendWindow | null => {
      if (w.convAmt != null && (sign > 0 ? r.begTraditional >= RATE_PROBE * r.inflationFactor : w.convAmt >= RATE_PROBE)) {
        return { ...w, convAmt: w.convAmt + sign * RATE_PROBE };
      }
      return wd >= 1 ? shiftSplit(w, sign * share, 'roth') ?? shiftSplit(w, sign * share, 'taxable') : null;
    };
    const m: MarginalRates = {};
    for (const sign of [1, -1] as const) {
      const probe = lever(sign);
      if (!probe) continue;
      const p = project(windows.map((x, j) => (j === i ? probe : x)));
      const rate = (sign * (cost(p, age) - base.get(age)!)) / RATE_PROBE;
      if (sign > 0) m.up = rate; else m.down = rate;
    }
    rates.set(age, m);
  }
  return rates;
}

/** Measured marginal rates per policy year for a policy (see measureRates). */
export function effectiveMarginalRates(plan: Plan, policy: BlendPolicy): Map<number, MarginalRates> {
  const startAge = policyStartAge(plan, policy);
  const windows = expandPerYear(policy, startAge, householdPlanThroughAgeA(plan));
  const project: Project = (w) => runProjection(plan, { policy: { windows: w, source: 'optimizer' } });
  return measureRates(windows, project(windows), startAge, project);
}

/** Pairs (high, low) where taking ordinary income out of year `high` saves more than putting it
 *  into year `low` costs: down(high) > up(low) + tolerance. One entry per high year, with the
 *  cheapest partner. Ignores growth, so on plans with returns an inversion can be justified. */
export function bracketInversions(rates: Map<number, MarginalRates>, tolerance = 0.01): BracketInversion[] {
  const out: BracketInversion[] = [];
  for (const [highAge, h] of rates) {
    if (h.down === undefined) continue;
    let low: [number, number] | null = null;
    for (const [age, l] of rates) {
      if (age === highAge || l.up === undefined) continue;
      if (l.up < h.down - tolerance && (!low || l.up < low[1])) low = [age, l.up];
    }
    if (low) out.push({ highAge, highRate: h.down, lowAge: low[0], lowRate: low[1] });
  }
  return out;
}

/** Nominal $ below a kink that anchors aim for; corrections stop within half of it. */
const KINK_MARGIN = 20;

interface Anchor {
  label: string;
  /** Current value of the quantity being targeted, nominal $. */
  metric: (r: ProjectionRow) => number;
  /** Target value, nominal $. */
  target: number;
}

/** Tax kinks for one year, as targets on that year's row. */
function anchorsFor(plan: Plan, r: ProjectionRow): Anchor[] {
  const f = r.inflationFactor;
  const single = r.filingStatus === 'Single';
  const ordTaxable = (x: ProjectionRow) => x.ordIncome - x.stdDeduction;
  const allTaxable = (x: ProjectionRow) => x.magi - x.stdDeduction;
  // Kinks are approached from below by KINK_MARGIN so the landing year's last dollar is taxed at
  // the lower rate (an overshoot of a few dollars flips marginalRate and pollutes the inversions).
  const out: Anchor[] = [{ label: 'standard deduction', metric: ordTaxable, target: -KINK_MARGIN }];
  for (const [top, rate] of single ? FED_BRACKETS_SINGLE : FED_BRACKETS_MFJ) {
    if (!Number.isFinite(top) || rate > 0.24) continue;
    out.push({ label: `${Math.round(rate * 100)}% bracket top`, metric: ordTaxable, target: top * f - KINK_MARGIN });
  }
  const ltcg0 = (single ? LTCG_BRACKETS_SINGLE : LTCG_BRACKETS_MFJ)[0][0];
  if (r.ltcg > 0) out.push({ label: '0% LTCG top', metric: allTaxable, target: ltcg0 * f - KINK_MARGIN });
  if (r.ageA >= 63) {
    for (const t of (single ? IRMAA_TIERS_SINGLE : IRMAA_TIERS_MFJ).slice(0, 3)) {
      out.push({ label: `IRMAA tier $${Math.round(t.magiTop / 1000)}K`, metric: (x) => x.magi, target: t.magiTop * f - 100 });
    }
  }
  if (plan.assumptions.modelACA && r.acaPremium > 0) {
    const fpl = federalPovertyLevel(plan.assumptions.acaHouseholdSize);
    out.push({ label: 'ACA 400% FPL', metric: (x) => x.acaMagi, target: 4 * fpl * f - 100 });
  }
  return out;
}

type Bucket = 'roth' | 'taxable';
const BUCKET_KEY: Record<Bucket, 'pctRoth' | 'pctTaxable'> = { roth: 'pctRoth', taxable: 'pctTaxable' };

/** Move `share` of the withdrawal from `bucket` into pre-tax (negative share moves it back).
 *  Returns null when the bucket or pre-tax share would go negative or past 1. */
function shiftSplit(w: BlendWindow, share: number, bucket: Bucket): BlendWindow | null {
  const k = BUCKET_KEY[bucket];
  const trad = w.pctTraditional + share;
  const other = w[k] - share;
  if (trad < -1e-9 || trad > 1 + 1e-9 || other < -1e-9) return null;
  const r4 = (x: number) => Math.max(0, Math.round(x * 10000) / 10000);
  return { ...w, pctTraditional: r4(trad), [k]: r4(other) };
}

export function auditPolicy(plan: Plan, policy: BlendPolicy, opts: AuditOptions = {}): AuditResult {
  const maxEvaluations = opts.maxEvaluations ?? 20000;
  const minGain = opts.minGain ?? 1;
  const families = new Set<AuditMoveKind>(opts.families ?? ['anchor', 'shift', 'polish']);
  const maxShiftDistance = opts.maxShiftDistance ?? Infinity;
  const maxRounds = opts.maxRounds ?? 12;
  const lockAge = opts.lockPreTaxBeforeAge ?? -Infinity;

  const startAge = policyStartAge(plan, policy);
  const planToAge = householdPlanThroughAgeA(plan);

  let evaluations = 0;
  const project: Project = (windows) => {
    evaluations++;
    return runProjection(plan, { policy: { windows, source: 'optimizer' } });
  };
  const budgetLeft = () => evaluations < maxEvaluations;

  let windows = expandPerYear(policy, startAge, planToAge);
  const inputWindows = windows;
  const ownsAny = windows.some((w) => w.convAmt != null);
  let proj = project(windows);
  const baseScore = score(proj);
  const baseRanOut = proj.ranOut;
  const baseInversions = bracketInversions(measureRates(windows, proj, startAge, project));
  let best = baseScore;
  const moves: AuditMove[] = [];
  const gainByKind: Record<AuditMoveKind, number> = { anchor: 0, shift: 0, polish: 0 };

  const rowAt = (p: ProjectionResult, age: number) => p.rows.find((r) => r.ageA === age);
  const ownsConv = (i: number) => windows[i].convAmt != null;

  /** Score a candidate; adopt it when it is a strict improvement. */
  const tryAdopt = (cand: BlendWindow[], kind: AuditMoveKind, ages: number[], description: string): boolean => {
    if (!budgetLeft()) return false;
    if (cand.some((w, i) => w.fromAge < lockAge && w.pctTraditional > inputWindows[i].pctTraditional + 1e-9)) return false;
    const p = project(cand);
    if (!contractClean(p, ownsAny, lockAge)) return false;
    const s = score(p);
    const better = proj.ranOut && !p.ranOut ? true : (!p.ranOut || proj.ranOut) && s > best + minGain;
    if (!better) return false;
    const gain = s - best;
    windows = cand; proj = p; best = s;
    moves.push({ kind, ages, description, gain });
    gainByKind[kind] += gain;
    return true;
  };

  const withWindow = (i: number, w: BlendWindow) => windows.map((x, j) => (j === i ? w : x));

  /** Resize year i so `anchor.metric` lands on target. The engine's response to a conversion or a
   *  pre-tax draw is not exactly 1:1 (tax gross-up, SS taxability), so correct up to 3 times using
   *  the trial projection's own row before scoring. */
  const anchorYear = (i: number, anchor: Anchor, lever: 'conv' | Bucket): boolean => {
    const age = startAge + i;
    let cand = windows;
    let row = rowAt(proj, age);
    if (!row) return false;
    for (let iter = 0; iter < 3; iter++) {
      const delta = anchor.target - anchor.metric(row!);
      if (Math.abs(delta) < KINK_MARGIN / 2) break;
      const w = cand[i];
      let next: BlendWindow | null;
      if (lever === 'conv') {
        next = { ...w, convAmt: Math.max(0, Math.round((w.convAmt ?? 0) + delta / row!.inflationFactor)) };
      } else {
        const wd = row!.wdTax + row!.wdTrd + row!.wdRth;
        if (wd < 1) return false;
        next = shiftSplit(w, delta / wd, lever);
      }
      if (!next) return false;
      cand = cand.map((x, j) => (j === i ? next! : x));
      if (!budgetLeft()) return false;
      const p = project(cand);
      row = rowAt(p, age);
      if (!row) return false;
    }
    if (cand === windows) return false;
    const leverLabel = lever === 'conv' ? 'conversion' : `pre-tax draw (offset from ${lever})`;
    return tryAdopt(cand, 'anchor', [age], `age ${age}: ${leverLabel} sized to ${anchor.label}`);
  };

  const runAnchors = (): boolean => {
    let improved = false;
    for (let i = 0; i < windows.length && budgetLeft(); i++) {
      const row = rowAt(proj, startAge + i);
      if (!row || row.begTraditional < 1000) continue;
      for (const a of anchorsFor(plan, row)) {
        if (ownsConv(i) && anchorYear(i, a, 'conv')) improved = true;
        for (const b of ['roth', 'taxable'] as const) if (anchorYear(i, a, b)) improved = true;
      }
    }
    return improved;
  };

  const SHIFT_DELTAS = opts.shiftDeltas ?? [20000, 5000, 1000];
  const runShifts = (): boolean => {
    let improved = false;
    const rates = measureRates(windows, proj, startAge, project);
    const pairs: Array<[number, number, number]> = [];
    for (let i = 0; i < windows.length; i++) {
      for (let j = 0; j < windows.length; j++) {
        const rateI = rates.get(startAge + i)?.down, rateJ = rates.get(startAge + j)?.up;
        if (i === j || rateI === undefined || rateJ === undefined || Math.abs(i - j) > maxShiftDistance) continue;
        const diff = rateI - rateJ;
        if (diff > 0.005) pairs.push([i, j, diff]);
      }
    }
    pairs.sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]);
    for (const [i, j] of pairs) {
      if (!budgetLeft()) break;
      const ageI = startAge + i, ageJ = startAge + j;
      const ri = rowAt(proj, ageI), rj = rowAt(proj, ageJ);
      if (!ri || !rj) continue;
      const wdI = ri.wdTax + ri.wdTrd + ri.wdRth;
      const wdJ = rj.wdTax + rj.wdTrd + rj.wdRth;
      for (const d of SHIFT_DELTAS) {
        // Each candidate moves δ (today's $) of ordinary income from the high-rate year i to the
        // low-rate year j, through either lever in each year: a conversion, or a pre-tax draw that
        // displaces (or is displaced by) a Roth/taxable draw so spending is unchanged.
        const convI = ownsConv(i) && (windows[i].convAmt ?? 0) >= d ? { ...windows[i], convAmt: (windows[i].convAmt ?? 0) - d } : null;
        const convJ = ownsConv(j) ? { ...windows[j], convAmt: (windows[j].convAmt ?? 0) + d } : null;
        const cands: Array<[BlendWindow | null, BlendWindow | null, string]> = [
          [convI, convJ, `$${d / 1000}K conversion from age ${ageI} to ${ageJ}`],
        ];
        for (const b of ['roth', 'taxable'] as const) {
          const drawI = wdI >= 1 ? shiftSplit(windows[i], -(d * ri.inflationFactor) / wdI, b) : null;
          const drawJ = wdJ >= 1 ? shiftSplit(windows[j], (d * rj.inflationFactor) / wdJ, b) : null;
          cands.push(
            [drawI, drawJ, `$${d / 1000}K pre-tax draw from age ${ageI} to ${ageJ} (via ${b})`],
            [drawI, convJ, `$${d / 1000}K pre-tax draw at age ${ageI} (via ${b}) to conversion at ${ageJ}`],
            [convI, drawJ, `$${d / 1000}K conversion at age ${ageI} to pre-tax draw at ${ageJ} (via ${b})`],
          );
        }
        let done = false;
        for (const [wi, wj, desc] of cands) {
          if (!wi || !wj) continue;
          const cand = windows.map((x, k) => (k === i ? wi : k === j ? wj : x));
          if (tryAdopt(cand, 'shift', [ageI, ageJ], desc)) { done = true; break; }
        }
        if (done) { improved = true; break; }
      }
    }
    return improved;
  };

  const CONV_STEPS = [-20000, -5000, -1000, 1000, 5000, 20000];
  const SPLIT_STEPS = [-0.1, -0.03, -0.01, 0.01, 0.03, 0.1];
  const runPolish = (): boolean => {
    let improved = false;
    for (let i = 0; i < windows.length && budgetLeft(); i++) {
      const age = startAge + i;
      if (ownsConv(i)) {
        for (const d of CONV_STEPS) {
          const c = (windows[i].convAmt ?? 0) + d;
          if (c < 0) continue;
          if (tryAdopt(withWindow(i, { ...windows[i], convAmt: c }), 'polish', [age], `age ${age}: conversion ${d > 0 ? '+' : ''}$${d / 1000}K`)) improved = true;
        }
      }
      for (const s of SPLIT_STEPS) {
        for (const b of ['roth', 'taxable'] as const) {
          const w = shiftSplit(windows[i], s, b);
          if (w && tryAdopt(withWindow(i, w), 'polish', [age], `age ${age}: pre-tax share ${s > 0 ? '+' : ''}${Math.round(s * 100)}pt vs ${b}`)) improved = true;
        }
        // Taxable ↔ Roth, pre-tax share fixed.
        const w = windows[i];
        const tax = w.pctTaxable + s, roth = w.pctRoth - s;
        if (tax >= 0 && roth >= 0 && tax <= 1 &&
          tryAdopt(withWindow(i, { ...w, pctTaxable: Math.round(tax * 10000) / 10000, pctRoth: Math.round(roth * 10000) / 10000 }), 'polish', [age], `age ${age}: taxable share ${s > 0 ? '+' : ''}${Math.round(s * 100)}pt vs roth`)) improved = true;
      }
    }
    return improved;
  };

  let converged = false;
  for (let round = 0; round < maxRounds && budgetLeft(); round++) {
    let improved = false;
    if (families.has('anchor')) improved = runAnchors() || improved;
    if (families.has('shift')) improved = runShifts() || improved;
    if (families.has('polish')) improved = runPolish() || improved;
    if (!improved && budgetLeft()) { converged = true; break; }
  }

  const gap = best - baseScore;
  return {
    baseScore,
    auditedScore: best,
    gap,
    gapPct: Math.abs(baseScore) > 1 ? (gap / Math.abs(baseScore)) * 100 : 0,
    baseRanOut,
    auditedRanOut: proj.ranOut,
    gainByKind,
    moves,
    policy: { windows, source: 'optimizer' },
    projection: proj,
    baseInversions,
    auditedInversions: bracketInversions(measureRates(windows, proj, startAge, project)),
    evaluations,
    converged,
  };
}

/** Audit exactly what an optimizer run ships: the plan as applyResultToPlan rewrites it (solved
 *  retirement age, scaled spending) and the shipped, compacted, rounded policy. */
export function auditOptimizeResult(livePlan: Plan, result: OptimizeResult, opts?: AuditOptions): AuditResult {
  const applied = applyResultToPlan(livePlan, result);
  // Earliest Retire forbids pre-59 pre-tax draws (see lockPreTaxBeforeAge); hold the audit to it.
  const lock = result.goal === 'min-retirement-age' ? { lockPreTaxBeforeAge: 59 } : {};
  return auditPolicy(applied, applied.customPolicy as BlendPolicy, { ...lock, ...opts });
}
