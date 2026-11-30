/** v2 canonicalize (redesign §7.3, D2, P4.3): one shipped form per policy, the engine as judge.
 *
 *  1. Normalize (idempotent by construction): integer `convAmt`; round-trip removal (v1's idea,
 *     optimizer.ts:1407: a year that converts $X and draws Roth back out converts less and draws
 *     pre-tax instead), a year at a time, solved exactly, each fix within τ, else the cheapest that
 *     clears the year (`roundTripCost`, outside the budget: the contract blocks);
 *     unreachable shares of a dead bucket to pre-tax (v1's `normalizeUnreachableSplits`); compact →
 *     expand, so the per-year policy and the compacted one `applyResultToPlan` stores are one plan.
 *  2. D2 tie-break moves, in order: fewer conversion years (merge a year into the nearest earlier
 *     conversion year, else the nearest later, else drop it) → earlier conversions (a year's amount
 *     one year earlier) → smoother pre-tax share (a spike year takes a neighbour's split) → taxable
 *     before Roth (a year's Roth share to taxable). A move is kept only when it strictly lowers the
 *     D2 key, loses ≤ τ = B / 16 against the current policy, keeps the constraints, leaves a
 *     normal form (no round-trip, no unreachable share) and keeps the total loss ≤ B =
 *     min($250, 0.01% of the input's metric). Sweeps repeat until one accepts nothing.
 *
 *  Acceptance depends only on the current policy, so canonicalizing the output again changes
 *  nothing unless the cumulative cap bound a move (`capBound`).
 *
 *  Constraints never get worse than the input's: not running out, the legacy floor (Max Spending)
 *  and the pre-59½ lock (`lockAge` set: no row draws early, `lockHolds`), each enforced when the input meets it.
 *  Under the lock no year before `lockAge` gains a pre-tax share (the unreachable rewrite and the
 *  round-trip rewrite send it to taxable or leave the year alone).
 *  Mode-owned conversions (`convAmt` absent) are never written. */
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection, type ProjectionResult } from '../projection';
import { optimizerOwnsConversions } from '../strategy/optimizerInput';
import { lockHolds } from './core/solve';
import { expandPerYear } from './core/years';

export interface CanonicalizeConstraints {
  /** Max Spending: end value ≥ legacy (enforced when the input meets it). */
  legacy?: number;
  /** Pre-59½ lock (`SolveOptions.lockAge`): no early draw (enforced when the input holds it); no year
   *  before this age gains a pre-tax share. */
  lockAge?: number;
}

export interface CanonicalizeOptions {
  /** Projection cap for the D2 moves. */
  maxEvaluations?: number;
}

export const CANONICALIZE_DEFAULTS = { maxEvaluations: 1500 };

export type CanonMove = 'round-trip' | 'unreachable' | 'merge-conversion' | 'earlier-conversion' | 'smooth' | 'taxable-first';

export interface CanonicalizeResult {
  /** One window per decision year, in normal form. */
  windows: BlendWindow[];
  proj: ProjectionResult;
  score: number;
  /** Input score − output score (negative: a gain). */
  loss: number;
  budget: number;
  evaluations: number;
  moves: Partial<Record<CanonMove, number>>;
  /** A move within τ was refused by the cumulative budget only (the fixed point may not hold). */
  capBound: boolean;
  /** Loss from round-trips no fix within τ / B could clear, taken anyway (contract
   *  `round-trip-conversion` blocks); `loss − roundTripCost ≤ budget`. */
  roundTripCost: number;
  /** A round-trip no rewrite could remove within the constraints. */
  roundTripLeft: boolean;
}

/** Total loss budget: min($250, 0.01% of the metric). */
export const lossBudget = (metric: number): number => Math.min(250, Math.abs(metric) * 1e-4);
/** Per-move tie threshold. */
export const moveTolerance = (budget: number): number => budget / 16;

// v1's compact tolerances (optimizer.ts:174, frozen): fractions within 1e-4, convAmt within $0.50.
const sameWindow = (a: BlendWindow, b: BlendWindow): boolean =>
  Math.abs(a.pctTaxable - b.pctTaxable) < 1e-4 &&
  Math.abs(a.pctTraditional - b.pctTraditional) < 1e-4 &&
  Math.abs(a.pctRoth - b.pctRoth) < 1e-4 &&
  Math.abs((a.convAmt ?? 0) - (b.convAmt ?? 0)) < 0.5;

/** v1's `compact` (optimizer.ts:180): neighbours within tolerance take the run's first window. */
export function compact(windows: BlendWindow[]): BlendWindow[] {
  if (windows.length === 0) return [];
  const out: BlendWindow[] = [{ ...windows[0] }];
  for (let i = 1; i < windows.length; i++) {
    const last = out[out.length - 1];
    if (sameWindow(last, windows[i])) last.toAge = windows[i].toAge;
    else out.push({ ...windows[i] });
  }
  return out;
}

/** compact → expand: each merged run identical rather than near-identical. */
const canonicalForm = (windows: BlendWindow[]): BlendWindow[] =>
  compact(windows).flatMap((w) => Array.from({ length: w.toAge - w.fromAge + 1 }, (_, k) => ({ ...w, fromAge: w.fromAge + k, toAge: w.fromAge + k })));

// v1's unreachable-split thresholds (optimizer.ts:934).
const UNREACHABLE_EPS = 1;
const UNREACHABLE_SHARE_EPS = 1e-4;
/** Round-trip: conversion and Roth draw in the same year above $1 (contract `round-trip-conversion`). */
const ROUND_TRIP_EPS = 1;

const rowsByAge = (proj: ProjectionResult) => new Map(proj.rows.map((r) => [r.ageA, r]));

const roundTripRows = (proj: ProjectionResult) => proj.rows.filter((r) => r.rothConv > ROUND_TRIP_EPS && r.wdRth > ROUND_TRIP_EPS).length;
export const hasRoundTrip = (proj: ProjectionResult) => roundTripRows(proj) > 0;

/** v1's unreachable rewrite for one year: a dead bucket's share moves to pre-tax. */
function unreachableFix(w: BlendWindow, row: ProjectionResult['rows'][number] | undefined): BlendWindow {
  if (!row) return w;
  const taxDead = row.wdTax < UNREACHABLE_EPS && row.endTaxable < UNREACHABLE_EPS;
  const rothDead = row.wdRth < UNREACHABLE_EPS && row.endRoth < UNREACHABLE_EPS;
  let { pctTaxable, pctTraditional, pctRoth } = w;
  if (taxDead && pctTaxable > UNREACHABLE_SHARE_EPS) { pctTraditional += pctTaxable; pctTaxable = 0; }
  if (taxDead && rothDead && pctRoth > UNREACHABLE_SHARE_EPS) { pctTraditional += pctRoth; pctRoth = 0; }
  return pctTaxable === w.pctTaxable && pctRoth === w.pctRoth ? w : { ...w, pctTaxable, pctTraditional, pctRoth };
}

const hasUnreachable = (windows: BlendWindow[], proj: ProjectionResult, skip: Set<number>) => {
  const rows = rowsByAge(proj);
  return windows.some((w) => !skip.has(w.fromAge) && unreachableFix(w, rows.get(w.fromAge)) !== w);
};

type RoundTripTarget = 'traditional' | 'taxable' | 'none';

/** v1's round-trip rewrite for one year (units: convAmt today's $, rows nominal). The Roth share
 *  moves to `target` ('none': the conversion shrinks only). */
function roundTripFix(w: BlendWindow, row: ProjectionResult['rows'][number] | undefined, target: RoundTripTarget): BlendWindow {
  const conv = w.convAmt ?? 0;
  if (conv <= 1 || !row || row.wdRth <= ROUND_TRIP_EPS || row.rothConv <= ROUND_TRIP_EPS) return w;
  const rt = Math.min(row.rothConv, row.wdRth);
  const convAmt = Math.max(0, Math.round(conv - rt / row.inflationFactor));
  const totalWD = row.wdTax + row.wdTrd + row.wdRth;
  if (totalWD <= 0 || target === 'none') return { ...w, convAmt };
  const shift = row.rothConv >= row.wdRth ? w.pctRoth : Math.min(rt / totalWD, w.pctRoth);
  return target === 'traditional'
    ? { ...w, convAmt, pctTraditional: w.pctTraditional + shift, pctRoth: w.pctRoth - shift }
    : { ...w, convAmt, pctTaxable: w.pctTaxable + shift, pctRoth: w.pctRoth - shift };
}

interface State { windows: BlendWindow[]; proj: ProjectionResult; score: number }

/** Exact round-trip rewrite of year `k`: the conversion falls by the realized round-trip, and the
 *  share moved from Roth to `target` is solved (regula falsi, ≤ 8 projections) so the year's Roth
 *  draw falls by the same amount: same ordinary income, same tax. Yields every state it scores. */
function* exactRoundTrip(
  windows: BlendWindow[], k: number, row: ProjectionResult['rows'][number], target: Exclude<RoundTripTarget, 'none'>,
  project: (ws: BlendWindow[]) => State,
): Generator<State> {
  const w = windows[k];
  const rt = Math.min(row.rothConv, row.wdRth);
  const convAmt = Math.max(0, Math.round((row.rothConv - rt) / row.inflationFactor));
  const goal = row.wdRth - rt;
  const at = (shift: number) => {
    const ws = windows.slice();
    ws[k] = target === 'traditional'
      ? { ...w, convAmt, pctTraditional: w.pctTraditional + shift, pctRoth: w.pctRoth - shift }
      : { ...w, convAmt, pctTaxable: w.pctTaxable + shift, pctRoth: w.pctRoth - shift };
    const st = project(canonicalForm(ws));
    return { st, f: (st.proj.rows.find((r) => r.ageA === w.fromAge)?.wdRth ?? 0) - goal };
  };
  let lo = { x: 0, ...at(0) };
  yield lo.st;
  if (lo.f <= ROUND_TRIP_EPS || w.pctRoth <= 0) return;
  let hi = { x: w.pctRoth, ...at(w.pctRoth) };
  yield hi.st;
  for (let i = 0; i < 6 && hi.f < -ROUND_TRIP_EPS; i++) {
    const x = lo.x + (hi.x - lo.x) * (lo.f / (lo.f - hi.f));
    const m = { x, ...at(x) };
    yield m.st;
    if (Math.abs(m.f) <= ROUND_TRIP_EPS) return;
    if (m.f > 0) lo = m; else hi = m;
  }
}

/** D2 key, compared lexicographically: conversion years, dollar-weighted conversion age, pre-tax
 *  share total variation, Roth share. */
function d2Key(windows: BlendWindow[]): [number, number, number, number] {
  let years = 0, timing = 0, tv = 0, roth = 0;
  windows.forEach((w, i) => {
    const c = w.convAmt ?? 0;
    if (c > 0) { years++; timing += c * w.fromAge; }
    if (i > 0) tv += Math.abs(w.pctTraditional - windows[i - 1].pctTraditional);
    roth += w.pctRoth;
  });
  return [years, timing, tv, roth];
}

const KEY_EPS = [0.5, 0.5, 1e-9, 1e-9];
const keyLower = (a: number[], b: number[]): boolean => {
  for (let i = 0; i < a.length; i++) {
    if (a[i] < b[i] - KEY_EPS[i]) return true;
    if (a[i] > b[i] + KEY_EPS[i]) return false;
  }
  return false;
};

export function canonicalize(plan: Plan, windows: BlendWindow[], constraints: CanonicalizeConstraints = {}, opts: CanonicalizeOptions = {}): CanonicalizeResult {
  const o = { ...CANONICALIZE_DEFAULTS, ...opts };
  const owns = optimizerOwnsConversions(plan.conversion);
  let evaluations = 0;
  const project = (ws: BlendWindow[]): State => {
    evaluations++;
    const proj = runProjection(plan, { policy: { windows: ws, source: 'optimizer' } });
    return { windows: ws, proj, score: proj.endTaxAdjustedReal };
  };

  const input = project(expandPerYear(plan, { windows, source: 'optimizer' }));
  const budget = lossBudget(input.score);
  const tau = moveTolerance(budget);
  const legacyOn = constraints.legacy != null && input.proj.endTaxAdjustedReal >= constraints.legacy;
  const lockOn = constraints.lockAge != null && lockHolds(input.proj, constraints.lockAge);
  const inputShortfall = input.proj.lifetimeShortfallReal;
  /** Constraints no worse than the input's. */
  /** Years whose pre-tax share must stay 0 (the input's locked years). */
  const lockedYear = (w: BlendWindow) => lockOn && w.fromAge < constraints.lockAge! && w.pctTraditional === 0;
  const lockedAges = new Set(input.windows.filter(lockedYear).map((w) => w.fromAge));
  const policyLockHolds = (ws: BlendWindow[]) => ws.every((w) => !lockedAges.has(w.fromAge) || w.pctTraditional === 0);
  const feasible = (p: ProjectionResult): boolean =>
    (input.proj.ranOut ? p.ranOut === input.proj.ranOut && p.lifetimeShortfallReal <= inputShortfall + 1 : !p.ranOut) &&
    (!legacyOn || p.endTaxAdjustedReal >= constraints.legacy!) &&
    (!lockOn || lockHolds(p, constraints.lockAge));
  /** Loss from round-trips no fix within τ / B could clear (the contract wins; reported apart). */
  let roundTripCost = 0;
  const withinBudget = (s: State) => input.score - roundTripCost - s.score <= budget;
  const ok = (s: State) => feasible(s.proj) && policyLockHolds(s.windows);
  const moves: CanonicalizeResult['moves'] = {};
  const count = (m: CanonMove) => { moves[m] = (moves[m] ?? 0) + 1; };

  // 1. Normalize.
  const integral = input.windows.map((w) => (w.convAmt != null && !Number.isInteger(w.convAmt) ? { ...w, convAmt: Math.round(w.convAmt) } : w));
  let cur = project(canonicalForm(integral));
  if (!ok(cur)) cur = input; // rounding alone cannot break a constraint in practice; keep the input if it does

  // Round-trips, a year at a time (earliest first): the conversion shrinks by the realized
  // round-trip and the Roth share moves to pre-tax (taxable in a locked year) until the Roth draw
  // falls by the same amount (regula falsi on the share), then v1's one-shot rewrite and the plain
  // fallbacks, then the conversion kept and the Roth draw stopped. A fix is kept when it clears the
  // year, loses ≤ τ and keeps the total within B; when none does, the cheapest that clears it is
  // taken anyway (the contract wins, your call 2026-11-23) and its loss goes to `roundTripCost`.
  const fixRoundTrip = (k: number): boolean => {
    const age = cur.windows[k].fromAge;
    const row = rowsByAge(cur.proj).get(age);
    if (!row || row.rothConv <= ROUND_TRIP_EPS || row.wdRth <= ROUND_TRIP_EPS) return false;
    const clears = (st: State) => { const r = rowsByAge(st.proj).get(age); return !r || r.rothConv <= ROUND_TRIP_EPS || r.wdRth <= ROUND_TRIP_EPS; };
    const keep = (st: State) => clears(st) && ok(st) && cur.score - st.score <= tau && withinBudget(st);
    const target: RoundTripTarget = lockedAges.has(age) ? 'taxable' : 'traditional';
    const tried: State[] = [];
    for (const st of exactRoundTrip(cur.windows, k, row, target, project)) { tried.push(st); if (keep(st)) break; }
    for (const t of [target, 'taxable', 'none'] as const) {
      if (tried.some(keep)) break;
      const ws = cur.windows.slice();
      ws[k] = roundTripFix(ws[k], row, t);
      if (ws[k] !== cur.windows[k]) tried.push(project(canonicalForm(ws)));
    }
    // Or keep the conversion and stop the Roth draw (its share to taxable, else pre-tax).
    for (const t of lockedAges.has(age) ? ['taxable'] as const : ['taxable', 'traditional'] as const) {
      if (tried.some(keep)) break;
      const w = cur.windows[k];
      const ws = cur.windows.slice();
      ws[k] = t === 'taxable' ? { ...w, pctTaxable: w.pctTaxable + w.pctRoth, pctRoth: 0 } : { ...w, pctTraditional: w.pctTraditional + w.pctRoth, pctRoth: 0 };
      tried.push(project(canonicalForm(ws)));
    }
    const top = (xs: State[]) => xs.reduce<State | null>((b, st) => (!b || st.score > b.score ? st : b), null);
    let best = top(tried.filter(keep));
    if (!best) {
      // Nothing within τ / B clears it: the cheapest rewrite that does, whatever it costs.
      best = top(tried.filter((st) => clears(st) && ok(st)));
      if (!best) return false;
      roundTripCost += Math.max(0, cur.score - best.score);
    }
    cur = best;
    count('round-trip');
    return true;
  };
  // Passes repeat until one fixes nothing, so a second canonicalize finds nothing either.
  for (let fixed = owns; fixed && hasRoundTrip(cur.proj);) {
    fixed = false;
    for (let k = 0; k < cur.windows.length && hasRoundTrip(cur.proj); k++) fixed = fixRoundTrip(k) || fixed;
  }
  const roundTripLeft = owns && hasRoundTrip(cur.proj);

  if (hasUnreachable(cur.windows, cur.proj, lockedAges)) {
    const rows = rowsByAge(cur.proj);
    const next = project(canonicalForm(cur.windows.map((w) => (lockedAges.has(w.fromAge) ? w : unreachableFix(w, rows.get(w.fromAge))))));
    if (ok(next) && withinBudget(next) && !(owns && roundTripRows(next.proj) > roundTripRows(cur.proj))) { cur = next; count('unreachable'); }
  }

  // 2. D2 moves.
  let capBound = false;
  const normal = (s: State) => !(owns && roundTripRows(s.proj) > roundTripRows(cur.proj)) && !hasUnreachable(s.windows, s.proj, lockedAges);
  /** Score and keep `ws` if it is a D2 move worth taking; true when kept. */
  const tryMove = (ws: BlendWindow[], m: CanonMove): boolean => {
    if (evaluations >= o.maxEvaluations) return false;
    const form = canonicalForm(ws);
    if (!keyLower(d2Key(form), d2Key(cur.windows))) return false;
    const next = project(form);
    if (cur.score - next.score > tau || !ok(next) || !normal(next)) return false;
    if (!withinBudget(next)) { capBound = true; return false; }
    cur = next;
    count(m);
    return true;
  };
  const convYears = () => cur.windows.map((w, k) => [k, w.convAmt ?? 0] as const).filter(([, c]) => c > 0);
  const withConv = (ws: BlendWindow[], k: number, convAmt: number) => { ws[k] = { ...ws[k], convAmt }; };

  const sweep = (): number => {
    let accepted = 0;
    // a. Fewer conversion years, smallest conversion first.
    if (owns) {
      for (let again = true; again;) {
        again = false;
        const years = convYears().sort((a, b) => a[1] - b[1] || a[0] - b[0]);
        for (const [k, c] of years) {
          const ks = years.map(([j]) => j);
          const earlier = ks.filter((j) => j < k).reduce((b, j) => Math.max(b, j), -1);
          const later = ks.filter((j) => j > k).reduce((b, j) => Math.min(b, j), Infinity);
          const targets = [earlier >= 0 ? earlier : null, Number.isFinite(later) ? later : null, -1].filter((t): t is number => t != null);
          for (const t of targets) {
            const ws = cur.windows.slice();
            withConv(ws, k, 0);
            if (t >= 0) withConv(ws, t, (ws[t].convAmt ?? 0) + c);
            if (tryMove(ws, 'merge-conversion')) { accepted++; again = true; break; }
          }
          if (again) break;
        }
      }
      // b. Earlier conversions: a year's amount into an empty year before it.
      for (let again = true; again;) {
        again = false;
        for (const [k, c] of convYears()) {
          if (k === 0 || (cur.windows[k - 1].convAmt ?? 0) > 0) continue;
          const ws = cur.windows.slice();
          withConv(ws, k, 0);
          withConv(ws, k - 1, c);
          if (tryMove(ws, 'earlier-conversion')) { accepted++; again = true; break; }
        }
      }
    }
    // c. Smoother pre-tax share: a spike year takes a neighbour's split (conversion unchanged).
    for (let k = 0; k < cur.windows.length; k++) {
      for (const j of [k - 1, k + 1]) {
        const n = cur.windows[j];
        if (!n || Math.abs(n.pctTraditional - cur.windows[k].pctTraditional) < UNREACHABLE_SHARE_EPS) continue;
        const ws = cur.windows.slice();
        ws[k] = { ...ws[k], pctTaxable: n.pctTaxable, pctTraditional: n.pctTraditional, pctRoth: n.pctRoth };
        if (tryMove(ws, 'smooth')) { accepted++; break; }
      }
    }
    // d. Taxable before Roth.
    for (let k = 0; k < cur.windows.length; k++) {
      const w = cur.windows[k];
      if (w.pctRoth <= UNREACHABLE_SHARE_EPS) continue;
      const ws = cur.windows.slice();
      ws[k] = { ...w, pctTaxable: w.pctTaxable + w.pctRoth, pctRoth: 0 };
      if (tryMove(ws, 'taxable-first')) accepted++;
    }
    return accepted;
  };
  while (evaluations < o.maxEvaluations && sweep() > 0) { /* until a sweep accepts nothing */ }

  return { windows: cur.windows, proj: cur.proj, score: cur.score, loss: input.score - cur.score, budget, evaluations, moves, capBound, roundTripCost, roundTripLeft };
}
