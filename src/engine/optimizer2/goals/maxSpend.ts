/** v2 Max Spending (redesign §7.3 as amended 2026-11-21, P4.1).
 *
 *  1. Opening level s₀ = `amortizationEstimate` (v1's formula; no `customPolicy` seed).
 *  2. Seed stage only at s₀: `solve` / `solveParallel` without HiGHS.
 *  3. LP max-s (`spendPasses`) from the seed stage's best: each pass realizes at its own level.
 *  4. Engine bracket: every LP pass and the seed stage are real projections, so a level any of
 *     them funds opens it as lo; hi is the lowest level an improved probe fails at. Missing sides
 *     are searched outward with probes. Then regula falsi (Illinois, bisection when a step leaves the bracket's
 *     inner 90% or two steps fail to halve it) on g(s) = end − legacy while funded,
 *     −lifetimeShortfallReal − legacy when it runs out, to max($500, 0.25% of lo) (v1's tolerance).
 *     A probe scores every known policy at s (one projection each) and improves the best with
 *     `probeBudget` projections; the result joins the known policies.
 *  5. `finalBudget` improve at lo from the best known policy there, then v1's two guard probes
 *     (hi if known, else lo + tol), each promoted when it meets the goal. Boundary push (P4.6):
 *     when the last guard still meets the goal, hi was set by weaker policies than those known
 *     now, so hi is dropped and steps 4–5 repeat (at most `PUSH_ROUNDS` rounds in all).
 *  5b. Floor restart (P4.6): when a seed-stage policy (raw or improved) has more than `FLOOR_MARGIN` of room
 *     above the legacy target at lo than lo's own policy, a `finalBudget` improve from it at lo, then the guard
 *     probes from it; when the last meets the goal, steps 4–5 repeat. Only raises lo.
 *  6. Nothing meets the goal: 50% of s₀, improved, with v1's headlines.
 *  7. The shipped policy is canonicalized at its level (`canonicalize.ts`, P4.3), the legacy floor
 *     and funding held, so the spend stays feasible; then its certificate (`certify.ts`: the seed
 *     stage's candidates, no LP bound).
 *
 *  Unless the plan allows early withdrawals, meeting the goal also means drawing nothing that pays the
 *  pre-59½ penalty (`lockHolds`; seeds, LP and moves hold the lock, `earlyLockAge`, P7.0). When no
 *  level meets it so, the whole search runs again without the lock (the penalty in the score).
 *
 *  When the optimizer owns conversions and the shipped policy keeps a round-trip `canonicalize` could
 *  not clear (P7.0 step 5: a fully locked year funded from Roth while converting), the search runs again
 *  in clean mode: a level is met only by a proof as Earliest Retire's (funded, lock held, no round-trip
 *  once canonicalize's zero-budget normalize has run) and moves may not raise the round-trip volume.
 *  Every other plan never runs it.
 *
 *  Conversions off ("None"): the "Optimizer decides" search first, its answer shipped when it converts
 *  nothing (`conversionsOff.ts`); else this search on the plan as is.
 *
 *  Feasible always means a real projection met the goal, so the returned spend is achievable.
 *  `plan` must already be `optimizerInput(plan)`. */
import type { Highs } from 'highs';
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { improve } from '../moves/improve';
import { earlyVolume, roundTripVolume } from '../moves/search';
import { earlyLockAge } from '../../earlyWithdrawal';
import { lockHolds, solve, solveParallel, type ImproveRunner, type SolveOptions, type SolveResult } from '../core/solve';
import { canonicalize, hasRoundTrip, type CanonicalizeOptions } from '../canonicalize';
import { certify, type Certificate, type CertifyOptions } from '../certify';
import { spendPasses, type SpendPassesOptions, type SpendPassesResult } from '../propose/lp/spendPasses';
import { conversionsOff, optimizerOwnsConversions, ownedView } from '../../strategy/optimizerInput';
import { conversionFree } from './conversionsOff';
import { progressRounds } from '../core/progress';
import { nothingToScale } from '../../fixedExpenses';
import { amortizationEstimate, falsiPoint, meetsSpendGoal, policyBoundary, SEARCH_DOWN, SEARCH_UP, spendMargin, spendScale, spendTol } from './spend';

export interface MaxSpendOptions {
  /** LP proposer; absent: seeds and engine probes only. */
  highs?: Highs;
  /** Seed stage at s₀ (`highs` and progress are set here). */
  solve?: Omit<SolveOptions, 'highs' | 'onProgress' | 'lockAge'>;
  passes?: SpendPassesOptions;
  canonicalize?: CanonicalizeOptions;
  certify?: CertifyOptions;
  /** Projections per probe improve. */
  probeBudget?: number;
  /** Projections for the improve at the boundary. */
  finalBudget?: number;
  /** Regula falsi / bisection probes inside the bracket. */
  maxProbes?: number;
  onProgress?: (frac: number, message?: string) => void;
}

export const MAX_SPEND_DEFAULTS = { probeBudget: 8000, finalBudget: 20000, maxProbes: 16 };

/** optimizer.ts SWL_GUARD_STEPS (copied). */
const GUARD_STEPS = 2;
/** Bracket rounds: a round repeats only while its last guard probe meets the goal (P4.6). */
const PUSH_ROUNDS = 3;
/** Floor restart trigger (P4.6): room above the legacy target a seed-stage policy must add at lo; G4's $100 floor.
 *  Keeps float-level ties on legacy-target plans (both ≈ $0 at the boundary) from triggering. */
const FLOOR_MARGIN = 100;

export type ProbeSource = 'seed' | 'lp' | 'probe' | 'final' | 'guard' | 'fallback';

export interface SpendProbe {
  spend: number;
  windows: BlendWindow[];
  proj: ProjectionResult;
  /** Not running out and end value ≥ legacy. */
  feasible: boolean;
  /** end − legacy while funded; −lifetimeShortfallReal − legacy when it runs out. */
  g: number;
  source: ProbeSource;
}

export interface MaxSpendResult {
  /** Recommended annual spending, today's $. */
  spend: number;
  /** The plan scaled to `spend` (zero-expense plans: v1's proxy stream). */
  evalPlan: Plan;
  windows: BlendWindow[];
  proj: ProjectionResult;
  feasible: boolean;
  /** The shipped probe's stage. */
  source: ProbeSource;
  /** spend / the plan's annual spending; NaN for a zero-expense plan. */
  multiplier: number;
  legacy: number;
  headline: string;
  headlineLabel: string;
  legacyTargetTaxAdjReal?: number;
  achievedLegacyTaxAdjReal?: number;
  evaluations: number;
  /** Every engine probe in order (seed stage, LP passes, bracket, final, guard). */
  probes: Array<Omit<SpendProbe, 'windows' | 'proj'>>;
  amortization: number;
  lp: { ran: boolean; stop?: SpendPassesResult['stop']; passes?: number; seconds: number };
  certificate: Certificate;
  seconds: { seeds: number; lp: number; bracket: number; canonicalize: number; total: number };
}

const fmtUSD = (n: number) => '$' + Math.round(n).toLocaleString();

type SeedRequest = { plan: Plan; opts: SolveOptions };
type Steps = Generator<SeedRequest, MaxSpendResult, SolveResult>;

export function maxSpend(plan: Plan, opts: MaxSpendOptions = {}): MaxSpendResult {
  const steps = maxSpendSteps(plan, opts);
  let r = steps.next();
  while (!r.done) r = steps.next(solve(r.value.plan, r.value.opts));
  return r.value;
}

/** `maxSpend` with the seed stage's improves on `runner` (a worker pool); same result. */
export async function maxSpendParallel(plan: Plan, runner: ImproveRunner, opts: MaxSpendOptions = {}): Promise<MaxSpendResult> {
  const steps = maxSpendSteps(plan, opts);
  let r = steps.next();
  while (!r.done) r = steps.next(await solveParallel(r.value.plan, runner, r.value.opts));
  return r.value;
}

/** Conversions off: the owned search first, shipped when it converts nothing (`conversionsOff.ts`). */
function* maxSpendSteps(plan: Plan, opts: MaxSpendOptions): Steps {
  if (!conversionsOff(plan.conversion)) return yield* lockedSteps(plan, opts);
  const progress = progressRounds(opts.onProgress);
  const owned = yield* lockedSteps(ownedView(plan), { ...opts, onProgress: progress.round(0.5) });
  const lockAge = earlyLockAge(plan);
  const free = owned.feasible
    ? conversionFree(owned, plan, (p) => meetsSpendGoal(p, owned.legacy) && (!lockHolds(owned.proj, lockAge) || lockHolds(p, lockAge)))
    : null;
  if (free) {
    const achieved = owned.legacy > 0 ? { achievedLegacyTaxAdjReal: free.proj.endTaxAdjustedReal } : {};
    progress.done();
    return { ...free, ...achieved, evaluations: free.evaluations + 1 };
  }
  const r = yield* lockedSteps(plan, { ...opts, onProgress: progress.round(1) });
  progress.done();
  return { ...r, evaluations: r.evaluations + owned.evaluations };
}

/** The search under the plan's pre-59½ lock (P7.0); when no level meets the goal without an early
 *  draw, the search again without it, so the best policy ships with the penalty in its score. */
function* lockedSteps(plan: Plan, opts: MaxSpendOptions): Steps {
  // Usually one search: it fills 90% of the bar, and each repeat 90% of what is left.
  const progress = progressRounds(opts.onProgress);
  const search = (lockAge: number | undefined, clean: boolean) => spendSearch(plan, { ...opts, onProgress: progress.round(0.9) }, lockAge, clean);
  const lockAge = earlyLockAge(plan);
  const locked = yield* search(lockAge, false);
  const at = locked.feasible || lockAge == null ? lockAge : undefined;
  const r = at === lockAge ? locked : yield* search(undefined, false);
  if (!r.feasible || !optimizerOwnsConversions(plan.conversion) || !hasRoundTrip(r.proj)) { progress.done(); return r; }
  const clean = yield* search(at, true);
  progress.done();
  return clean.feasible && !hasRoundTrip(clean.proj) ? clean : r;
}

function* spendSearch(plan: Plan, opts: MaxSpendOptions, lockAge: number | undefined, clean: boolean): Steps {
  const o = { ...MAX_SPEND_DEFAULTS, ...opts };
  const lock = lockAge != null ? { lockAge } : {};
  const lockMoves = lockAge != null ? { lockPreTaxBeforeAge: lockAge, holdLock: true } : {};
  const t0 = performance.now();
  const legacy = plan.assumptions.legacyTargetTaxAdjReal ?? 0;
  // Never reached from the app: runOptimizer refuses Max Spending when every row is locked (P7.0a).
  if (nothingToScale(plan.expenseStreams)) throw new Error('Max Spending: every expense row is locked, nothing to scale');
  const { base, scaleTo } = spendScale(plan);
  const s0 = amortizationEstimate(plan, legacy);
  // End value only: see `candidateScore`.
  const moves = { ...o.solve?.moves, endValueOnly: true };
  let evaluations = 0;
  const probes: SpendProbe[] = [];
  // Monotone: the boundary push re-runs the bracket after the final probe.
  const progress = progressRounds(o.onProgress).report;

  // A level funded only with early draws fails the goal: its margin is negative, deeper the more it draws.
  const gOf = (p: ProjectionResult) => (lockHolds(p, lockAge) ? spendMargin(p, legacy) : Math.min(spendMargin(p, legacy), -earlyVolume(p)));
  const meets = (p: ProjectionResult) => meetsSpendGoal(p, legacy) && lockHolds(p, lockAge);
  /** Clean mode: a round-trip proves the level only when canonicalize's normalize clears it (its
   *  windows then stand in); otherwise the level fails, deeper the more it round-trips. */
  const probeOf = (spend: number, windows: BlendWindow[], proj: ProjectionResult, source: ProbeSource): SpendProbe => {
    if (!clean || !hasRoundTrip(proj)) return { spend, windows, proj, feasible: meets(proj), g: gOf(proj), source };
    if (meets(proj)) {
      const k = canonicalize(scaleTo(spend), windows, { legacy, ...lock }, { maxEvaluations: 0 });
      evaluations += k.evaluations;
      if (!k.roundTripLeft && meets(k.proj)) return { spend, windows: k.windows, proj: k.proj, feasible: true, g: gOf(k.proj), source };
    }
    return { spend, windows, proj, feasible: false, g: Math.min(gOf(proj), -roundTripVolume(proj)), source };
  };
  /** Meeting the goal first, then g. */
  const beats = (a: SpendProbe, b: SpendProbe) => (a.feasible !== b.feasible ? a.feasible : a.g > b.g);

  // Known policies, first seen first (scored in this order, so ties keep the earlier one).
  const known: BlendWindow[][] = [];
  const seen = new Set<string>();
  const learn = (w: BlendWindow[]) => {
    const k = JSON.stringify(w);
    if (!seen.has(k)) { seen.add(k); known.push(w); }
  };

  let lo: SpendProbe | null = null, hi: SpendProbe | null = null;
  let bestLegacySeen = -Infinity;
  /** Every point that meets the goal proves its spend; only an improved probe's failure bounds it
   *  (one fixed policy failing — the seed's or an LP pass's — says nothing about the others). */
  const BOUNDS: ReadonlySet<ProbeSource> = new Set(['probe', 'final', 'guard']);
  const record = (c: SpendProbe) => {
    probes.push(c);
    learn(c.windows);
    if (!c.proj.ranOut) bestLegacySeen = Math.max(bestLegacySeen, c.proj.endTaxAdjustedReal);
    if (c.feasible) { if (!lo || c.spend > lo.spend || (c.spend === lo.spend && c.g > lo.g)) lo = c; }
    else if (BOUNDS.has(c.source) && (!hi || c.spend < hi.spend)) hi = c;
    // A failing level below a feasible one is the search's noise, not a bound.
    if (lo && hi && hi.spend <= lo.spend) hi = null;
  };

  /** Best known policy at `spend` (or `from` alone when given), improved with `budget` projections
   *  (never worse than its start). */
  const probe = (spend: number, budget: number, source: ProbeSource, from?: BlendWindow[]): SpendProbe => {
    const p = scaleTo(spend);
    let start: SpendProbe | null = null;
    for (const w of from ? [from] : known) {
      const c = probeOf(spend, w, runProjection(p, { policy: { windows: w, source: 'optimizer' } }), source);
      evaluations++;
      if (!start || beats(c, start)) start = c;
    }
    const r = improve(p, { windows: start!.windows, source: 'optimizer' }, { ...moves, maxEvaluations: budget, ...lockMoves, ...(clean ? { noRoundTrip: true } : {}) });
    evaluations += r.evaluations;
    const c = probeOf(spend, r.windows, r.proj, source);
    return beats(start!, c) ? start! : c;
  };

  // 1–2. Seed stage at s₀.
  progress(0, `Testing ${fmtUSD(s0)}/yr (amortization seed)…`);
  const seedPlan = scaleTo(s0);
  const seedResult = yield { plan: seedPlan, opts: { ...o.solve, moves, ...lock, onProgress: (f) => progress(0.3 * f, `Testing ${fmtUSD(s0)}/yr (amortization seed)…`) } };
  evaluations += seedResult.evaluations;
  const seed = probeOf(s0, seedResult.best.windows, seedResult.best.proj, 'seed');
  record(seed);
  // The seed policy's own boundary (projections only): bracket points, and the LP's reference,
  // so the model linearizes where that policy is funded rather than where it runs out.
  const sb = policyBoundary(scaleTo, seed.windows, legacy, s0);
  evaluations += sb.runs;
  for (const p of [sb.lo, sb.hi]) if (p) record(probeOf(p.spend, seed.windows, p.proj, 'seed'));
  const tSeeds = performance.now();

  // 3. LP max-s from the seed stage's best, at its boundary.
  const lp: MaxSpendResult['lp'] = { ran: false, seconds: 0 };
  if (o.highs) {
    progress(0.3, 'Solving the tax model…');
    const r = spendPasses(o.highs, scaleTo, { spend: (sb.lo ?? sb.hi)?.spend ?? s0, policy: { windows: seed.windows, source: 'optimizer' } }, legacy, {
      ...o.passes, ...lock, onProgress: (f) => progress(0.3 + 0.3 * f, 'Solving the tax model…'),
    });
    evaluations += r.evaluations;
    Object.assign(lp, { ran: true, stop: r.stop, passes: r.passes.length, seconds: r.seconds });
    for (const c of r.candidates) record(probeOf(c.spend, c.policy.windows, c.proj, 'lp'));
  }
  const tLp = performance.now();

  // 4–5, repeated (boundary push, P4.6): when v1's last guard probe still meets the goal, the bracket
  // was closed by failures of weaker policies than the ones known now, so it re-opens above the answer.
  const bracket = () => {
    for (let round = 0; round < PUSH_ROUNDS; round++) {
      // 4. Engine bracket: open the missing side, then regula falsi.
      if (!lo) {
        // Nothing met the goal: search down from the lowest failing level seen (any source).
        const from = Math.min(...probes.map((p) => p.spend));
        for (const f of SEARCH_DOWN) {
          const d = from * f;
          progress(0.6, `Testing ${fmtUSD(d)}/yr…`);
          record(probe(d, o.probeBudget, 'probe'));
          if (lo) break;
        }
      } else if (!hi) {
        const from = (lo as SpendProbe).spend;
        for (const f of SEARCH_UP) {
          const d = from * f;
          progress(0.6, `Testing ${fmtUSD(d)}/yr…`);
          record(probe(d, o.probeBudget, 'probe'));
          if (hi) break;
        }
      }
      if (!lo) break;

      let gl = (lo as SpendProbe).g, gh = hi ? (hi as SpendProbe).g : NaN;
      let last: 'lo' | 'hi' | null = null;
      const widths: number[] = [];
      for (let i = 0; i < o.maxProbes && hi; i++) {
        const L: SpendProbe = lo, H: SpendProbe = hi;
        const width = H.spend - L.spend;
        if (width <= spendTol(L.spend)) break;
        const x = falsiPoint(L.spend, gl, H.spend, gh, widths);
        widths.push(width);
        progress(0.6 + 0.3 * (i / o.maxProbes), `Refining ${fmtUSD(x)}/yr…`);
        const c = probe(x, o.probeBudget, 'probe');
        record(c);
        if (c.feasible) { gl = c.g; if (last === 'lo') gh /= 2; last = 'lo'; }
        else { gh = c.g; if (last === 'hi') gl /= 2; last = 'hi'; }
      }

      // 5. Full-budget improve at the boundary, then v1's guard probes.
      const L: SpendProbe = lo;
      progress(0.95, `Refining ${fmtUSD(L.spend)}/yr…`);
      record(probe(L.spend, o.finalBudget, 'final'));
      if (!guards()) break;
      hi = null;
    }
  };
  /** v1's guard probes above lo (hi first when known), each promoted when it meets the goal; from
   *  `start` (each guard then starts from the last one) instead of the best known policy when given.
   *  True when the last one met the goal. */
  const guards = (start?: BlendWindow[]) => {
    let met = false;
    for (let i = 0; i < GUARD_STEPS; i++) {
      const at: SpendProbe = lo as unknown as SpendProbe;
      const h = hi as SpendProbe | null;
      const d = i === 0 && h && h.spend > at.spend ? h.spend : at.spend + spendTol(at.spend);
      progress(0.98, `Verifying ${fmtUSD(d)}/yr…`);
      const c = probe(d, o.probeBudget, 'guard', start);
      record(c);
      met = c.feasible;
      if (!met) break;
      if (start) start = c.windows;
    }
    return met;
  };
  bracket();

  // 5b. Floor restart (P4.6): a raw or improved seed-stage policy that has more than FLOOR_MARGIN of
  // room above the legacy target at lo than lo's own policy (the certificate's floorMargin signal) means
  // the bracket's policies came from a weaker basin. Improve from it at lo, then the guard probes from
  // it; when the last one meets the goal, steps 4–5 repeat. lo never falls, so the spend is never lower.
  if (lo) {
    const L: SpendProbe = lo;
    const p = scaleTo(L.spend);
    let floor: SpendProbe | null = null;
    for (const c of seedResult.pool) {
      const f = probeOf(L.spend, c.windows, runProjection(p, { policy: { windows: c.windows, source: 'optimizer' } }), 'final');
      evaluations++;
      if (!floor || beats(f, floor)) floor = f;
    }
    if (floor && floor.feasible && floor.g > L.g + FLOOR_MARGIN) {
      progress(0.95, `Refining ${fmtUSD(L.spend)}/yr…`);
      const r = probe(L.spend, o.finalBudget, 'final', floor.windows);
      record(r);
      if (r.g > L.g && guards(r.windows)) { hi = null; bracket(); }
    }
  }
  progress(1, 'Done');
  const tEnd = performance.now();
  const seconds = { seeds: (tSeeds - t0) / 1000, lp: (tLp - tSeeds) / 1000, bracket: (tEnd - tLp) / 1000, canonicalize: 0, total: (tEnd - t0) / 1000 };
  // 7. Canonical form at the shipped level.
  const ship = (spend: number, windows: BlendWindow[]) => {
    const tc = performance.now();
    const k = canonicalize(scaleTo(spend), windows, { legacy, ...lock }, o.canonicalize);
    const cert = certify({ plan: scaleTo(spend), windows: k.windows, proj: k.proj, legacy, ...lock, candidates: seedResult.candidates }, o.certify);
    evaluations += k.evaluations + cert.evaluations;
    seconds.canonicalize = (performance.now() - tc) / 1000;
    seconds.total += seconds.canonicalize;
    return { ...k, certificate: cert.certificate };
  };
  const trace = () => probes.map(({ spend, feasible, g, source }) => ({ spend, feasible, g, source }));
  const common = { legacy, evaluations, amortization: s0, lp, seconds };

  // 6. Nothing met the goal.
  if (!lo) {
    const spend = s0 * 0.5;
    const c = probe(spend, o.finalBudget, 'fallback');
    probes.push(c);
    const k = ship(spend, c.windows);
    const out = {
      ...common, spend, evalPlan: scaleTo(spend), windows: k.windows, proj: k.proj, feasible: meets(k.proj), source: c.source, certificate: k.certificate,
      multiplier: base > 0 ? spend / base : NaN, evaluations, probes: trace(),
    };
    if (legacy > 0) {
      return {
        ...out,
        headline: `Cannot leave ${fmtUSD(legacy)} after tax — best achievable is ${fmtUSD(bestLegacySeen > -Infinity ? bestLegacySeen : 0)}`,
        headlineLabel: 'Max sustainable spending — legacy target unreachable',
        legacyTargetTaxAdjReal: legacy,
      };
    }
    return { ...out, headline: 'Plan depletes even at 50% of estimated sustainable spending', headlineLabel: 'Max sustainable spending' };
  }

  const best: SpendProbe = lo;
  const k = ship(best.spend, best.windows);
  const multiplier = base > 0 ? best.spend / base : NaN;
  const achieved = k.proj.endTaxAdjustedReal;
  return {
    ...common, spend: best.spend, evalPlan: scaleTo(best.spend), windows: k.windows, proj: k.proj, feasible: true, source: best.source, certificate: k.certificate,
    multiplier, evaluations, probes: trace(),
    headline: legacy > 0
      ? `${fmtUSD(best.spend)}/yr (today's $) · leaves ${fmtUSD(achieved)} after tax`
      : `${fmtUSD(best.spend)}/yr (today's $)`,
    headlineLabel: legacy > 0
      ? `Max sustainable spending leaving ${fmtUSD(legacy)} after tax (target ${fmtUSD(legacy)})`
      : base > 0
        ? `Max sustainable spending — ${Math.round(multiplier * 100)}% of current plan`
        : 'Max sustainable spending',
    legacyTargetTaxAdjReal: legacy > 0 ? legacy : undefined,
    achievedLegacyTaxAdjReal: legacy > 0 ? achieved : undefined,
  };
}
