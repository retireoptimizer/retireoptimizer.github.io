/** v2 inner solve (redesign §2, §7.1, P3.2): candidates → improve → best.
 *
 *  1. Seeds (propose/seeds.ts), each scored raw; or, with `start`, that one policy instead (a start
 *     hook for the start-independence gate G6, P5.9).
 *  2. Every crude+ seed (pure splits, v1's screens) is improved with the moves, `seedBudget`
 *     projections each (crude+'s budget), plus the best `gridSeeds` grid seeds at `gridBudget`.
 *     The improves are independent jobs: in process (`solve`) or on a worker pool (`solveParallel`),
 *     results taken in job order either way.
 *  3. LP proposal (§12): linearization passes with pass 0 = the best seed after improvement, so the
 *     output stays f(plan, goal). Under the pre-59½ lock the model holds pre-tax at 0 in fully locked
 *     years (`lockAge`, P4.2; P7.0).
 *     Skipped without HiGHS, or when every seed runs out (the model is infeasible there too).
 *  4. The LP's best realized pass is improved with `lpBudget` projections.
 *  4b. With `secondReference` (Max End, P5.10): one LP pass from the best improved seed other than
 *     the reference, run beside step 3 (on the pool's `passes` runner when there is one). A pass
 *     from the strongest seed can realize below it at the node limit and stop the chain while
 *     another seed's pass climbs. When its realized policy beats the best by > $1 it is improved
 *     with `lpBudget`; both join the candidates only when the improved one beats the best by more
 *     than canonicalize's loss budget, so the shipped result never moves for less.
 *  5. Best candidate: lock-respecting first, then not running out, then a strict gain > $1, in the
 *     fixed order above (raw seeds, improved seeds, LP, improved LP, second LP, its improve), so
 *     ties keep the earlier one.
 *
 *  `plan` must already be `optimizerInput(plan)`. The engine is the only judge: every score is a
 *  projection's `endTaxAdjustedReal`. */
import type { Highs } from 'highs';
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { improve, type ImproveOptions, type ImproveResult } from '../moves/improve';
import { applyLock, seeds } from '../propose/seeds';
import { optimizerOwnsConversions } from '../../strategy/optimizerInput';
import { linearizationPasses, type PassesOptions, type PassesStop, type PassRecord } from '../propose/lp/passes';
import { expandPerYear } from './years';
import { candidateScore } from './score';
import { drawsEarly } from '../../earlyWithdrawal';

export interface SolveOptions {
  /** LP proposer; absent: seeds only. */
  highs?: Highs;
  /** Pre-59½ lock (the plan avoids early withdrawals, `earlyLockAge`): set, a candidate is valid only
   *  when no row draws early (`lockHolds`), improves hold it (`holdLock`), and pre-tax shares before
   *  this Person A age (every pre-tax owner under 59½) stay 0. Absent: no lock. */
  lockAge?: number;
  /** Projections per improved crude+ seed (pure splits and v1's screens: every one is improved). */
  seedBudget?: number;
  /** Grid seeds improved, best raw score first. */
  gridSeeds?: number;
  /** Projections per improved grid seed. */
  gridBudget?: number;
  /** Projections for the LP proposal's improve. */
  lpBudget?: number;
  passes?: PassesOptions;
  /** One LP pass from a second reference beside the main chain (step 4b, P5.10). Default false. */
  secondReference?: boolean;
  /** Start from this policy instead of the seed set (G6, P5.9; scorecard only). Fitted to the plan's
   *  decision years, conversions as the plan owns them, the lock applied. */
  start?: BlendWindow[];
  /** Move options shared by every improve (budget and lock are set per stage). */
  moves?: Omit<ImproveOptions, 'maxEvaluations' | 'lockPreTaxBeforeAge' | 'onEvaluation' | 'onRound'>;
  /** Per-improve trace (studies): every candidate source with its moves and round starts. */
  onImprove?: (source: CandidateSource, r: ImproveResult, rounds: Array<{ round: number; key: string; evaluations: number; score: number }>, seconds: number) => void;
  onProgress?: (frac: number, message?: string) => void;
}

/** seedBudget = crude+'s audit budget (P1.3), so v2 never scores below crude+ on a seed it shares. */
export const SOLVE_DEFAULTS = { seedBudget: 60000, gridSeeds: 3, gridBudget: 12000, lpBudget: 20000 };

export type CandidateSource = `seed:${string}` | `improved:${string}` | 'lp' | 'improved:lp' | 'lp2' | 'improved:lp2';

export interface SolveCandidate {
  source: CandidateSource;
  /** One window per decision year (LP: as realized, last window open-ended). */
  windows: BlendWindow[];
  proj: ProjectionResult;
  score: number;
  ranOut: boolean;
  /** Respects the pre-tax lock in every row. */
  valid: boolean;
}

export interface CandidateSummary {
  source: CandidateSource; score: number; ranOut: boolean; valid: boolean;
  /** Improves only: projections used and whether a full round found nothing. */
  evaluations?: number; converged?: boolean;
}

export interface SolveResult {
  best: SolveCandidate;
  candidates: CandidateSummary[];
  /** Every candidate with its policy, in `candidates` order (Earliest Retire falls back to the next
   *  best when the best does not prove the age, P4.6). */
  pool: SolveCandidate[];
  /** Engine projections (seeds, improves, LP passes and realize). */
  evaluations: number;
  lp: {
    ran: boolean; stop?: PassesStop; bestPass?: number; passes?: number; frozen?: string[]; seconds: number;
    /** Model-side bound (engine $): the dual bound of the best pass's MILP, or the first pass's when
     *  no pass beat the reference. A bound on the model inside that pass's trust region at its
     *  linearization, only meaningful when `frozen` is empty (`certify.ts`). */
    bound?: number;
    /** Step 4b: the second reference, its pass's engine score and whether it joined the candidates. */
    second?: { reference: CandidateSource; score: number; ranOut: boolean; adopted: boolean; seconds: number };
  };
  /** Wall seconds per stage. */
  seconds: { seeds: number; lp: number; improveLp: number; total: number };
}

/** Under the pre-59½ lock (`lockAge` set), no row draws money that pays the early-withdrawal penalty:
 *  the engine's own per-person test (`drawsEarly`). */
export const lockHolds = (proj: ProjectionResult, lockAge?: number): boolean =>
  lockAge == null || !proj.rows.some(drawsEarly);

/** Not running out first, then a strict gain above $1. */
export const better = (a: SolveCandidate, b: SolveCandidate): boolean =>
  a.ranOut !== b.ranOut ? !a.ranOut : a.score > b.score + 1;

/** Stage weights of the progress bar: seeds, LP passes, LP improve. */
const STAGES = [0.35, 0.3, 0.35];
const TICK = 0.005;

/** One seed improve, self-contained so a worker can run it: `improve(plan, { windows }, opts)`. */
export interface ImproveJob {
  source: CandidateSource;
  windows: BlendWindow[];
  opts: Omit<ImproveOptions, 'onEvaluation' | 'onRound'> & { maxEvaluations: number };
}

export interface ImproveOutcome {
  result: ImproveResult;
  seconds: number;
  /** Round starts (only when traced, `onImprove`). */
  rounds?: Array<{ round: number; key: string; evaluations: number; score: number }>;
}

/** One LP chain from a reference (step 4b), self-contained so a worker with HiGHS can run it. */
export interface PassJob { windows: BlendWindow[]; opts: PassesOptions }

/** What step 4b reads of `linearizationPasses`. */
export interface PassOutcome {
  best: { windows: BlendWindow[]; proj: ProjectionResult; score: number; ranOut: boolean; pass: number };
  passes: PassRecord[];
  seconds: number;
}

/** Runs one LP chain; the promise starts the work at once. */
export type PassRunner = (plan: Plan, job: PassJob) => Promise<PassOutcome>;

/** Runs one whole solve, the LP with the runner's own HiGHS when `lp`; the promise starts the work at
 *  once. Options must be data (no callbacks). */
export type SolveRunner = (plan: Plan, opts: Omit<SolveOptions, 'highs' | 'onProgress' | 'onImprove'>, lp: boolean) => Promise<SolveResult>;

/** Runs the seed improves, results in job order (the solve's output never depends on scheduling).
 *  `onDone(k)` after each job finishes, in any order. With `passes`, step 4b runs there, beside
 *  the main chain; without it, in process. With `solve`, a goal can run a whole solve beside
 *  another (Max End's baseline, P5.10). */
export type ImproveRunner = ((plan: Plan, jobs: ImproveJob[], onDone?: (k: number) => void) => Promise<ImproveOutcome[]>) & { passes?: PassRunner; solve?: SolveRunner };

export function runPassJob(highs: Highs, plan: Plan, job: PassJob): PassOutcome {
  const r = linearizationPasses(highs, plan, { windows: job.windows, source: 'optimizer' }, job.opts);
  const b = r.best;
  return { best: { windows: b.policy.windows, proj: b.proj, score: b.score, ranOut: b.ranOut, pass: b.pass }, passes: r.passes, seconds: r.seconds };
}

/** The solve asks its driver for the seed improves, to start step 4b's chain, and for its outcome. */
type Request = { kind: 'improve'; jobs: ImproveJob[] } | { kind: 'spawn'; job: PassJob } | { kind: 'join' };
type Steps = Generator<Request, SolveResult, ImproveOutcome[] | PassOutcome | undefined>;

/** The solve with the seed improves done in process, one after the other. */
export function solve(plan: Plan, opts: SolveOptions = {}): SolveResult {
  const o = { ...SOLVE_DEFAULTS, ...opts };
  let lastFrac = -1;
  const progress = progressTicker(o, () => lastFrac, (f) => { lastFrac = f; });
  const steps = solveSteps(plan, o, progress);
  const jobs = (steps.next().value as Extract<Request, { kind: 'improve' }>).jobs;
  const outcomes = jobs.map((job, k) => {
    const at = STAGES[0] * (k / jobs.length), span = STAGES[0] / jobs.length;
    const rounds: NonNullable<ImproveOutcome['rounds']> = [];
    const ti = performance.now();
    const result = improve(plan, { windows: job.windows, source: 'optimizer' }, {
      ...job.opts,
      onEvaluation: (n) => progress(at + span * Math.min(1, n / job.opts.maxEvaluations), 'Improving starting points…'),
      ...(o.onImprove ? { onRound: (round: number, ws: BlendWindow[], evaluations: number, score: number) => rounds.push({ round, key: JSON.stringify(ws), evaluations, score }) } : {}),
    });
    return { result, seconds: (performance.now() - ti) / 1000, rounds };
  });
  let pending: PassOutcome | undefined;
  let r = steps.next(outcomes);
  while (!r.done) {
    const req = r.value;
    if (req.kind === 'spawn') pending = runPassJob(o.highs!, plan, req.job);
    r = steps.next(req.kind === 'join' ? pending : undefined);
  }
  return r.value;
}

/** The solve with the seed improves handed to `runner` (e.g. a worker pool). Same result as
 *  `solve` for any runner that returns `improve`'s results in job order. */
export async function solveParallel(plan: Plan, runner: ImproveRunner, opts: SolveOptions = {}): Promise<SolveResult> {
  const o = { ...SOLVE_DEFAULTS, ...opts };
  let lastFrac = -1;
  const progress = progressTicker(o, () => lastFrac, (f) => { lastFrac = f; });
  const steps = solveSteps(plan, o, progress);
  const jobs = (steps.next().value as Extract<Request, { kind: 'improve' }>).jobs;
  let done = 0;
  const outcomes = await runner(plan, jobs, () => progress(STAGES[0] * (++done / jobs.length), 'Improving starting points…'));
  let pending: Promise<PassOutcome> | undefined;
  let r = steps.next(outcomes);
  while (!r.done) {
    const req = r.value;
    if (req.kind === 'spawn') pending = runner.passes ? runner.passes(plan, req.job) : Promise.resolve(runPassJob(o.highs!, plan, req.job));
    r = steps.next(req.kind === 'join' ? await pending : undefined);
  }
  return r.value;
}

function progressTicker(o: SolveOptions, last: () => number, set: (f: number) => void) {
  return (frac: number, message: string) => {
    if (frac - last() < TICK && frac < 1) return;
    set(frac);
    o.onProgress?.(frac, message);
  };
}

function* solveSteps(plan: Plan, o: SolveOptions & typeof SOLVE_DEFAULTS, progress: (frac: number, message: string) => void): Steps {
  const t0 = performance.now();
  const cands: SolveCandidate[] = [];
  const summaries: CandidateSummary[] = [];
  let evaluations = 0;
  const add = (c: SolveCandidate, extra: Partial<CandidateSummary> = {}) => {
    cands.push(c);
    summaries.push({ source: c.source, score: c.score, ranOut: c.ranOut, valid: c.valid, ...extra });
  };
  const jobOpts = (budget: number): ImproveJob['opts'] =>
    ({ ...o.moves, maxEvaluations: budget, ...(o.lockAge != null ? { lockPreTaxBeforeAge: o.lockAge, holdLock: true } : {}) });
  const adopt = (source: CandidateSource, { result: r, seconds, rounds }: ImproveOutcome) => {
    o.onImprove?.(source, r, rounds ?? [], seconds);
    evaluations += r.evaluations;
    const c: SolveCandidate = { source, windows: r.windows, proj: r.proj, score: r.score, ranOut: r.ranOut, valid: lockHolds(r.proj, o.lockAge) };
    add(c, { evaluations: r.evaluations, converged: r.converged });
    return c;
  };
  const pick = (pool: SolveCandidate[]) => {
    const valid = pool.some((c) => c.valid) ? pool.filter((c) => c.valid) : pool;
    return valid.reduce((b, c) => (better(c, b) ? c : b));
  };

  // 1–2. Seeds, raw then improved (by the caller: in process or a pool).
  progress(0, 'Scoring starting points…');
  const starts = o.start ? [{ id: 'start', windows: startSeed(plan, o.start, o.lockAge) }] : seeds(plan, o.lockAge);
  const raw = starts.map((s): SolveCandidate => {
    const proj = runProjection(plan, { policy: { windows: s.windows, source: 'optimizer' } });
    evaluations++;
    return { source: `seed:${s.id}`, windows: s.windows, proj, score: candidateScore(proj, o.moves?.endValueOnly), ranOut: proj.ranOut, valid: lockHolds(proj, o.lockAge) };
  });
  raw.forEach((c) => add(c));
  const isGrid = (c: SolveCandidate) => c.source.startsWith('seed:split:');
  const grid = raw.filter(isGrid).sort((a, b) => (better(a, b) ? -1 : better(b, a) ? 1 : 0)).slice(0, o.gridSeeds);
  const jobs: ImproveJob[] = [
    ...raw.filter((c) => !isGrid(c)).map((c) => [c, o.seedBudget] as const),
    ...grid.map((c) => [c, o.gridBudget] as const),
  ].map(([c, budget]) => ({ source: `improved:${c.source.slice('seed:'.length)}`, windows: c.windows, opts: jobOpts(budget) }));
  const outcomes = (yield { kind: 'improve', jobs }) as ImproveOutcome[];
  const improvedSeeds = jobs.map((j, k) => adopt(j.source, outcomes[k]));
  const tSeeds = performance.now();

  // 3. LP proposal from the best improved seed.
  const reference = pick(improvedSeeds.length ? improvedSeeds : raw);
  const lp: SolveResult['lp'] = { ran: false, seconds: 0 };
  let lpBest: SolveCandidate | null = null;
  const passOpts = o.lockAge != null ? { ...o.passes, lockAge: o.lockAge } : o.passes;
  // 4b. Second reference, started now so it runs beside the main chain.
  const second = o.secondReference && o.highs && !reference.ranOut ? secondReference(improvedSeeds, reference) : undefined;
  if (second) yield { kind: 'spawn', job: { windows: second.windows, opts: { ...passOpts, maxPasses: 1 } } };
  if (o.highs && !reference.ranOut) {
    progress(STAGES[0], 'Solving the tax model…');
    const r = linearizationPasses(o.highs, plan, { windows: reference.windows, source: 'optimizer' }, {
      ...passOpts, onProgress: (f) => progress(STAGES[0] + STAGES[1] * f, 'Solving the tax model…'),
    });
    evaluations += 1 + r.passes.reduce((s, p) => s + p.realizeIters, 0);
    const boundPass = r.passes[r.best.pass > 0 ? r.best.pass - 1 : 0];
    Object.assign(lp, {
      ran: true, stop: r.stop, bestPass: r.best.pass, passes: r.passes.length, frozen: r.coverage.frozen, seconds: r.seconds,
      ...(boundPass?.bound != null ? { bound: boundPass.bound } : {}),
    });
    if (r.best.pass > 0) {
      lpBest = { source: 'lp', windows: r.best.policy.windows, proj: r.best.proj, score: r.best.score, ranOut: r.best.ranOut, valid: lockHolds(r.best.proj, o.lockAge) };
      add(lpBest);
    }
  }
  const tLp = performance.now();

  // 4. Improve the LP proposal (in process: one job, nothing to spread).
  if (lpBest) {
    const at = STAGES[0] + STAGES[1];
    const ti = performance.now();
    const result = improve(plan, expandPerYearPolicy(plan, lpBest.windows), {
      ...jobOpts(o.lpBudget), onEvaluation: (n) => progress(at + STAGES[2] * Math.min(1, n / o.lpBudget), 'Refining the proposal…'),
    });
    adopt('improved:lp', { result, seconds: (performance.now() - ti) / 1000 });
  }

  // 4b. Second reference: joined, improved when it beats the best, kept only beyond the budget.
  if (second) {
    const r2 = (yield { kind: 'join' }) as PassOutcome;
    evaluations += 1 + r2.passes.reduce((s, p) => s + p.realizeIters, 0);
    const cur = pick(cands);
    const lp2: SolveCandidate = { source: 'lp2', windows: r2.best.windows, proj: r2.best.proj, score: r2.best.score, ranOut: r2.best.ranOut, valid: lockHolds(r2.best.proj, o.lockAge) };
    let adopted = false;
    if (r2.best.pass > 0 && lp2.valid && better(lp2, cur)) {
      const ti = performance.now();
      const result = improve(plan, expandPerYearPolicy(plan, lp2.windows), jobOpts(o.lpBudget));
      evaluations += result.evaluations;
      const imp: SolveCandidate = { source: 'improved:lp2', windows: result.windows, proj: result.proj, score: result.score, ranOut: result.ranOut, valid: lockHolds(result.proj, o.lockAge) };
      if (imp.valid && !imp.ranOut && imp.score > cur.score + canonBudget(cur.score)) {
        adopted = true;
        add(lp2);
        o.onImprove?.('improved:lp2', result, [], (performance.now() - ti) / 1000);
        add(imp, { evaluations: result.evaluations, converged: result.converged });
      }
    }
    lp.second = { reference: second.source, score: r2.best.score, ranOut: r2.best.ranOut, adopted, seconds: r2.seconds };
  }
  const tEnd = performance.now();
  progress(1, 'Done');

  return {
    best: pick(cands), candidates: summaries, pool: cands, evaluations, lp,
    seconds: { seeds: (tSeeds - t0) / 1000, lp: (tLp - tSeeds) / 1000, improveLp: (tEnd - tLp) / 1000, total: (tEnd - t0) / 1000 },
  };
}

/** Canonicalize's total loss budget (`canonicalize.ts` `lossBudget`, not imported: it imports this
 *  module): step 4b's candidates must beat the best by more than canonicalize can take back. */
const canonBudget = (metric: number): number => Math.min(250, Math.abs(metric) * 1e-4);

/** Step 4b's reference: the best improved seed other than `reference` (lock-respecting, funded), or
 *  none when it is the same policy. */
function secondReference(improved: SolveCandidate[], reference: SolveCandidate): SolveCandidate | undefined {
  const rest = improved.filter((c) => c !== reference && c.valid && !c.ranOut);
  if (!rest.length) return undefined;
  const next = rest.reduce((b, c) => (better(c, b) ? c : b));
  return JSON.stringify(next.windows) === JSON.stringify(reference.windows) ? undefined : next;
}

/** A caller's start policy as a seed at `plan`. */
function startSeed(plan: Plan, windows: BlendWindow[], lockAge?: number): BlendWindow[] {
  const owns = optimizerOwnsConversions(plan.conversion);
  const ws = expandPerYear(plan, { windows, source: 'optimizer' }).map((w) => ({ ...w, convAmt: owns ? (w.convAmt ?? 0) : undefined }));
  return applyLock(ws, lockAge);
}

const expandPerYearPolicy = (plan: Plan, windows: BlendWindow[]) =>
  ({ windows: expandPerYear(plan, { windows, source: 'optimizer' }), source: 'optimizer' as const });
