/** v2 Earliest Retire (redesign §7.3 as amended 2026-11-23, P4.2).
 *
 *  An age is feasible when some policy funds the plan retired then (`!ranOut`) and, when the plan
 *  avoids early withdrawals (the default, P7.0), draws nothing that pays the pre-59½ penalty
 *  (`lockHolds`, the engine's per-person test; seeds and moves hold pre-tax at 0 in the years every
 *  pre-tax owner is under 59½, `earlyLockAge`). A plan that allows them has no lock: "locked" below
 *  is then the same as unlocked. Walk down from Person A's retirement age to the
 *  floor max(current age, 40):
 *  1. Proof by projection: the next-older age's policy (v1's warm start: the new first year
 *     taxable-first), then every locked seed; the first that funds the plan proves the age.
 *  2. No proof: one locked improve (`probeBudget`) from the known policy closest to funded. If it
 *     funds the plan the age is proven; if not, this is the failing age (an improved failure is the
 *     bound; one fixed policy failing says nothing about the others).
 *  3. Stop reason at the failing age: every unlocked seed and known policy, then one unlocked
 *     improve only if none funds the plan: funded → `early-trad`, else `ran-out`; the walk reaching
 *     the floor → `floor`. An unlocked policy that funds it without an early draw proves the
 *     age after all, and the walk continues.
 *  4. At the failing age, one full locked solve (`solve` / `solveParallel`, the lock inside the LP)
 *     at the earliest proven age, then a retry of the failing age from the solve's policy (v1's
 *     warm start comes from an optimized policy too): its projection, else one locked improve. A
 *     retry that funds the plan proves the age and the walk resumes below it. The shipped policy
 *     is the better of the last solve's best and the walk's proof at the earliest proven age (a
 *     walk that reaches the floor gets its solve there).
 *  5. Start age unproven: the locked solve runs there. If it funds the plan the walk resumes below
 *     it; otherwise v1's "earlier ages infeasible" headline with the solve's best.
 *
 *  6. The shipped policy is canonicalized at the answer age (`canonicalize.ts`, P4.3) with the lock
 *     and funding held, so the age stays proven; then its certificate (`certify.ts`: the locked
 *     solve at the answer age, its candidates and LP bound).
 *
 *  Every proof (steps 1–5 and the shipped solve candidate) must also be round-trip-free when the
 *  optimizer owns conversions (P4.6, your call 2026-11-24): a conversion and a Roth draw in the same
 *  year before 59 reach pre-tax money the lock forbids. A candidate with a round-trip proves the
 *  age only if canonicalize's normalize step clears it with funding and the lock held; the cleared
 *  policy is the proof.
 *  7. The shipped proof gets one clean re-improve before canonicalize (P5.8, `CLEAN_BUDGET`):
 *     `holdLock`, plus `noRoundTrip` when the optimizer owns conversions, so every adopted move
 *     keeps the proof valid. With owned conversions the solve's improves climb through round-trips
 *     the proof rejects, so the shipped policy could be a raw seed or a normalized candidate no move
 *     had touched since; elsewhere the reduced `RETIRE_SOLVE` budgets leave it short of converged.
 *     The re-improve starts from it and only adopts gains, so it never ships less.
 *
 *  Conversions off ("None"): the "Optimizer decides" search first, its answer shipped when it converts
 *  nothing (`conversionsOff.ts`); else this search on the plan as is.
 *
 *  `plan` must already be `optimizerInput(plan)`. */
import type { Highs } from 'highs';
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { shiftRetirementAge } from '../../retirementAgeShift';
import { calendarYearAge } from '../../../lib/ageUtils';
import { conversionsOff, optimizerOwnsConversions, ownedView } from '../../strategy/optimizerInput';
import { conversionFree } from './conversionsOff';
import { improve } from '../moves/improve';
import { earlyLockAge } from '../../earlyWithdrawal';
import { applyLock, seeds } from '../propose/seeds';
import { expandPerYear } from '../core/years';
import { canonicalize, hasRoundTrip, type CanonicalizeOptions } from '../canonicalize';
import { certify, type Certificate, type CertifyOptions } from '../certify';
import { better, lockHolds, solve, solveParallel, type ImproveRunner, type SolveCandidate, type SolveOptions, type SolveResult } from '../core/solve';
import { progressRounds } from '../core/progress';

export interface EarliestRetireOptions {
  /** LP proposer for the final solve; absent: seeds and moves only. */
  highs?: Highs;
  /** The final solve, over `RETIRE_SOLVE` (`highs`, the lock and progress are set here). */
  solve?: Omit<SolveOptions, 'highs' | 'onProgress' | 'lockAge'>;
  /** Projections per probe improve (locked at an unproven age, unlocked for the stop reason). */
  probeBudget?: number;
  canonicalize?: CanonicalizeOptions;
  certify?: CertifyOptions;
  onProgress?: (frac: number, message?: string) => void;
}

/** The final solve's budgets: v1 spends one ~8K-projection inner optimize per age, so the full Max
 *  End budgets (`SOLVE_DEFAULTS`, one 60K improve per crude+ seed, up to 4 LP passes) cost 1.87× v1
 *  per run (paired median, 18 full-set plans) for at most $4.3K more end value at the same age. */
export const RETIRE_SOLVE: Omit<SolveOptions, 'highs' | 'onProgress' | 'lockAge'> = {
  seedBudget: 8000, gridSeeds: 1, gridBudget: 4000, lpBudget: 8000, passes: { maxPasses: 1, propose: { widths: [1], maxPasses: 1 } },
};

export const EARLIEST_RETIRE_DEFAULTS = { probeBudget: 8000 };

/** Projections for the clean re-improve of the shipped proof (step 7, P5.8); B-owned converges
 *  in ~27K. */
export const CLEAN_BUDGET = 30000;

/** optimizer.ts min-retirement-age floor (copied). */
export const MIN_AGE_FLOOR = 40;

export type StopReason = 'early-trad' | 'ran-out' | 'floor';
/** How an age was settled: proven by the walk's projections, a locked probe, an unlocked policy
 *  that happened to hold the lock, the start-age solve, or a retry from the solve one year older;
 *  `failed` = the failing age. */
export type AgeOutcome = 'walk' | 'probe' | 'unlocked' | 'solve' | 'retry' | 'failed';

export interface EarliestRetireResult {
  /** Earliest proven age; the start age when none is. */
  age: number;
  feasible: boolean;
  /** The plan retired at `age`. */
  evalPlan: Plan;
  windows: BlendWindow[];
  proj: ProjectionResult;
  /** null when no age is feasible. */
  stop: StopReason | null;
  /** The shipped policy came from the walk (projection or probe) or the final solve. */
  source: 'walk' | 'solve';
  headline: string;
  headlineLabel: string;
  minAge: number;
  evaluations: number;
  ages: Array<{ age: number; outcome: AgeOutcome }>;
  lp: SolveResult['lp'];
  certificate: Certificate;
  seconds: { walk: number; solve: number; canonicalize: number; total: number };
}

interface Proof { windows: BlendWindow[]; proj: ProjectionResult }

type SolveRequest = { plan: Plan; opts: SolveOptions };
type Steps = Generator<SolveRequest, EarliestRetireResult, SolveResult>;

export function earliestRetire(plan: Plan, opts: EarliestRetireOptions = {}): EarliestRetireResult {
  const steps = earliestRetireSteps(plan, opts);
  let next = steps.next();
  while (!next.done) next = steps.next(solve(next.value.plan, next.value.opts));
  return next.value;
}

/** `earliestRetire` with the final solve's seed improves on `runner` (a worker pool); same result. */
export async function earliestRetireParallel(plan: Plan, runner: ImproveRunner, opts: EarliestRetireOptions = {}): Promise<EarliestRetireResult> {
  const steps = earliestRetireSteps(plan, opts);
  let next = steps.next();
  while (!next.done) next = steps.next(await solveParallel(next.value.plan, runner, next.value.opts));
  return next.value;
}

/** Closer to funding the plan: not running out first, then less shortfall or more end value. */
const reach = (p: ProjectionResult) => (p.ranOut ? -p.lifetimeShortfallReal : p.endTaxAdjustedReal);
const closer = (a: ProjectionResult, b: ProjectionResult) => (a.ranOut !== b.ranOut ? !a.ranOut : reach(a) > reach(b));

/** Conversions off: the owned search first, shipped when it converts nothing (`conversionsOff.ts`). */
function* earliestRetireSteps(plan: Plan, opts: EarliestRetireOptions): Steps {
  if (!conversionsOff(plan.conversion)) return yield* walkSteps(plan, opts);
  const progress = progressRounds(opts.onProgress);
  const owned = yield* walkSteps(ownedView(plan), { ...opts, onProgress: progress.round(0.5) });
  const lockAge = earlyLockAge(plan);
  const free = owned.feasible ? conversionFree(owned, plan, (p) => !p.ranOut && lockHolds(p, lockAge)) : null;
  if (free) { progress.done(); return { ...free, evaluations: free.evaluations + 1 }; }
  const r = yield* walkSteps(plan, { ...opts, onProgress: progress.round(1) });
  progress.done();
  return { ...r, evaluations: r.evaluations + owned.evaluations };
}

function* walkSteps(plan: Plan, opts: EarliestRetireOptions): Steps {
  const o = { ...EARLIEST_RETIRE_DEFAULTS, ...opts };
  const t0 = performance.now();
  const startAge = plan.personA.retirementAge;
  const minAge = Math.max(calendarYearAge(plan.personA.dob), MIN_AGE_FLOOR);
  const moves = o.solve?.moves ?? {};
  // Walks and solves alternate an unknown number of times: a walk fills 30% of what is left (by the
  // ages it covers), a solve 75%.
  const progress = progressRounds(o.onProgress);
  // Ages are Person A's and the dates of birth fixed, so the lock is the same at every retirement age.
  const lockAge = earlyLockAge(plan);
  const meets = (p: ProjectionResult) => !p.ranOut && lockHolds(p, lockAge);
  const owns = optimizerOwnsConversions(plan.conversion);
  let evaluations = 0;
  const ages: EarliestRetireResult['ages'] = [];
  const project = (p: Plan, windows: BlendWindow[]) => {
    evaluations++;
    return runProjection(p, { policy: { windows, source: 'optimizer' } });
  };

  /** Policies to try at `p`: the next-older proof extended to the new first year(s), then seeds. */
  const candidates = (p: Plan, warm: BlendWindow[] | null, lock: boolean): BlendWindow[][] => {
    const at = lock ? lockAge : undefined;
    const out = warm ? [applyLock(expandPerYear(p, { windows: warm, source: 'optimizer' }), at)] : [];
    const seen = new Set(out.map((w) => JSON.stringify(w)));
    for (const s of seeds(p, at)) { const k = JSON.stringify(s.windows); if (!seen.has(k)) { seen.add(k); out.push(s.windows); } }
    return out;
  };

  /** The proof `c` gives at `p`: funded, the lock held and, when the optimizer owns conversions, no
   *  round-trip (cleared by canonicalize's normalize step if it can); null when it proves nothing. */
  const prove = (p: Plan) => (c: Proof): Proof | null => {
    if (!meets(c.proj)) return null;
    if (!owns || !hasRoundTrip(c.proj)) return c;
    const k = canonicalize(p, c.windows, lockAge != null ? { lockAge } : {}, { maxEvaluations: 0 });
    evaluations += k.evaluations;
    return !k.roundTripLeft && meets(k.proj) ? { windows: k.windows, proj: k.proj } : null;
  };
  const funded = (c: Proof): Proof | null => (c.proj.ranOut ? null : c);

  /** First candidate `accept` turns into a proof, else the best improved from the closest one. */
  const settle = (p: Plan, list: BlendWindow[][], accept: (c: Proof) => Proof | null, lock: boolean): { proof: Proof | null; probed: boolean; closest: Proof } => {
    let closest: Proof | null = null;
    for (const windows of list) {
      const c = { windows, proj: project(p, windows) };
      const proof = accept(c);
      if (proof) return { proof, probed: false, closest: c };
      if (!closest || closer(c.proj, closest.proj)) closest = c;
    }
    const r = improve(p, { windows: closest!.windows, source: 'optimizer' }, { ...moves, maxEvaluations: o.probeBudget, ...(lock && lockAge != null ? { lockPreTaxBeforeAge: lockAge } : {}) });
    evaluations += r.evaluations;
    const c = { windows: r.windows, proj: r.proj };
    return { proof: accept(c), probed: true, closest: closer(r.proj, closest!.proj) ? c : closest! };
  };

  // Walk state, mutated by `walk` and `solveAt` (an object, so narrowing never goes stale).
  const st: { best: (Proof & { age: number }) | null; stop: StopReason; solved: { age: number; result: SolveResult } | null; walkSeconds: number; solveSeconds: number } =
    { best: null, stop: 'floor', solved: null, walkSeconds: 0, solveSeconds: 0 };

  /** Walk down from `from` (warm-started from `warm`) to the first failing age (returned), or
   *  null at the floor. */
  const walk = (from: number, warm: BlendWindow[] | null): number | null => {
    const tw = performance.now();
    const at = progress.round(0.3);
    const span = Math.max(1, from - minAge + 1);
    for (let age = from; age >= minAge; age--) {
      at?.((from - age) / span, `Testing retirement at age ${age}…`);
      const p = shiftRetirementAge(plan, age);
      const locked = settle(p, candidates(p, warm, true), prove(p), true);
      if (locked.proof) {
        ages.push({ age, outcome: locked.probed ? 'probe' : 'walk' });
        st.best = { age, ...locked.proof };
        warm = locked.proof.windows;
        continue;
      }
      // The failing age: why (an unlocked policy funding it without an early draw proves it after all).
      const unlocked = settle(p, [...candidates(p, warm, false), locked.closest.windows], funded, false);
      const proof = unlocked.proof && prove(p)(unlocked.proof);
      if (proof) {
        ages.push({ age, outcome: 'unlocked' });
        st.best = { age, ...proof };
        warm = proof.windows;
        continue;
      }
      ages.push({ age, outcome: 'failed' });
      st.stop = unlocked.proof ? 'early-trad' : 'ran-out';
      st.walkSeconds += (performance.now() - tw) / 1000;
      return age;
    }
    st.stop = 'floor';
    st.walkSeconds += (performance.now() - tw) / 1000;
    return null;
  };
  /** The failing age's record, re-settled. */
  const resettle = (outcome: AgeOutcome) => { ages[ages.length - 1] = { ...ages[ages.length - 1], outcome }; };

  const solveAt = function* (age: number): Generator<SolveRequest, SolveResult, SolveResult> {
    const at = progress.round(0.75);
    at?.(0, `Optimizing retirement at age ${age}…`);
    const ts = performance.now();
    const result = yield {
      plan: shiftRetirementAge(plan, age),
      opts: { ...RETIRE_SOLVE, ...o.solve, ...(o.highs ? { highs: o.highs } : {}), ...(lockAge != null ? { lockAge } : {}), ...(at ? { onProgress: (f: number) => at(f, `Optimizing retirement at age ${age}…`) } : {}) },
    };
    st.solveSeconds += (performance.now() - ts) / 1000;
    evaluations += result.evaluations;
    st.solved = { age, result };
    return result;
  };

  // Walk; at each failing age, the full locked solve one year older (the answer so far, or the
  // start age when nothing is proven) and a retry from its policy, v1's warm start from an
  // optimized policy. The walk resumes below an age the retry proves.
  let from = startAge;
  let warm: BlendWindow[] | null = null;
  for (let f = walk(from, warm); f != null; f = walk(from, warm)) {
    const solveAge = st.best ? st.best.age : startAge;
    const r = yield* solveAt(solveAge);
    if (!st.best) {
      // 5. Nothing proven at the start age: the solve there decides.
      const proof = prove(shiftRetirementAge(plan, startAge))(r.best);
      if (!proof) break;
      resettle('solve');
      st.best = { age: startAge, ...proof };
      [from, warm] = [startAge - 1, proof.windows];
      continue;
    }
    const tw = performance.now();
    const p = shiftRetirementAge(plan, f);
    const retry = settle(p, [applyLock(expandPerYear(p, { windows: r.best.windows, source: 'optimizer' }), lockAge)], prove(p), true);
    st.walkSeconds += (performance.now() - tw) / 1000;
    if (!retry.proof) break;
    resettle('retry');
    st.best = { age: f, ...retry.proof };
    [from, warm] = [f - 1, retry.proof.windows];
  }

  const finish = (r: Omit<EarliestRetireResult, 'minAge' | 'ages' | 'evaluations' | 'seconds' | 'lp' | 'certificate'>, solved: SolveResult): EarliestRetireResult => {
    const lp = solved.lp;
    // 6. Canonical form at the answer age.
    const tc = performance.now();
    const lock = lockAge != null ? { lockAge } : {};
    const k = canonicalize(r.evalPlan, r.windows, lock, o.canonicalize);
    const cert = certify({ plan: r.evalPlan, windows: k.windows, proj: k.proj, ...lock, candidates: solved.candidates, lp }, o.certify);
    evaluations += k.evaluations + cert.evaluations;
    progress.done();
    return {
      ...r, windows: k.windows, proj: k.proj, certificate: cert.certificate, minAge, ages, evaluations, lp,
      seconds: { walk: st.walkSeconds, solve: st.solveSeconds, canonicalize: (performance.now() - tc) / 1000, total: (performance.now() - t0) / 1000 },
    };
  };

  const b = st.best;
  if (!b) {
    const s = st.solved!.result;
    return finish({
      age: startAge, feasible: false, evalPlan: plan, windows: s.best.windows, proj: s.best.proj, stop: null, source: 'solve',
      headline: `Age ${startAge} (current — earlier ages infeasible)`, headlineLabel: 'Earliest feasible retirement',
    }, s);
  }

  // 4. Full locked solve at the earliest proven age (reused when the start-age solve is that age).
  const s = st.solved?.age === b.age ? st.solved.result : yield* solveAt(b.age);
  const walkCand: SolveCandidate = { source: 'seed:walk', windows: b.windows, proj: b.proj, score: b.proj.endTaxAdjustedReal, ranOut: false, valid: true };
  // The solve's best candidate that proves the age (round-trip-free once normalized), tried in
  // score order while one could still beat the walk's proof.
  const proveAt = prove(shiftRetirementAge(plan, b.age));
  const ranked = [s.best, ...s.pool.filter((c) => c !== s.best && c.valid && !c.ranOut).sort((x, y) => y.score - x.score)];
  let solveCand: SolveCandidate | null = null;
  for (const c of ranked) {
    if (!c.valid || !better(c, walkCand)) continue;
    const proof = proveAt(c);
    if (proof) { solveCand = { ...c, windows: proof.windows, proj: proof.proj, score: proof.proj.endTaxAdjustedReal }; break; }
  }
  const useSolve = solveCand != null && better(solveCand, walkCand);
  let shipped = useSolve ? solveCand! : walkCand;
  // 7. Clean re-improve of the shipped proof.
  {
    const r = improve(shiftRetirementAge(plan, b.age), { windows: shipped.windows, source: 'optimizer' },
      { ...moves, maxEvaluations: CLEAN_BUDGET, ...(lockAge != null ? { lockPreTaxBeforeAge: lockAge, holdLock: true } : {}), ...(owns ? { noRoundTrip: true } : {}) });
    evaluations += r.evaluations;
    if (meets(r.proj) && !(owns && hasRoundTrip(r.proj)) && r.score > shipped.score + 1) shipped = { ...shipped, windows: r.windows, proj: r.proj, score: r.score };
  }
  const stop = st.stop;
  return finish({
    age: b.age, feasible: true, evalPlan: shiftRetirementAge(plan, b.age), windows: shipped.windows, proj: shipped.proj, stop,
    source: useSolve ? 'solve' : 'walk',
    headline: `Age ${b.age}`,
    headlineLabel: stop === 'early-trad' ? 'Earliest retirement on penalty-free assets'
      : stop === 'floor' ? `Earliest feasible retirement — age ${minAge} floor reached`
        : 'Earliest feasible retirement',
  }, s);
}
