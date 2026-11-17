/** v2 inner solve (redesign §2, §7.1, P3.2): candidates → improve → best.
 *
 *  1. Seeds (propose/seeds.ts), each scored raw.
 *  2. Every crude+ seed (pure splits, v1's screens) is improved with the moves, `seedBudget`
 *     projections each (crude+'s budget), plus the best `gridSeeds` grid seeds at `gridBudget`.
 *  3. LP proposal (§12): linearization passes with pass 0 = the best seed after improvement, so the
 *     output stays f(plan, goal). Skipped without HiGHS, when every seed runs out (the model is
 *     infeasible there too), or under a pre-tax lock (the model has no lock until P4.2).
 *  4. The LP's best realized pass is improved with `lpBudget` projections.
 *  5. Best candidate: lock-respecting first, then not running out, then a strict gain > $1, in the
 *     fixed order above (raw seeds, improved seeds, LP, improved LP), so ties keep the earlier one.
 *
 *  `plan` must already be `optimizerInput(plan)`. The engine is the only judge: every score is a
 *  projection's `endTaxAdjustedReal`. */
import type { Highs } from 'highs';
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { improve, type ImproveOptions, type ImproveResult } from '../moves/improve';
import { seeds } from '../propose/seeds';
import { linearizationPasses, type PassesOptions, type PassesStop } from '../propose/lp/passes';
import { expandPerYear } from './years';

export interface SolveOptions {
  /** LP proposer; absent: seeds only. */
  highs?: Highs;
  /** No pre-tax draw before this Person A age (Earliest Retire). */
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
  /** Move options shared by every improve (budget and lock are set per stage). */
  moves?: Omit<ImproveOptions, 'maxEvaluations' | 'lockPreTaxBeforeAge' | 'onEvaluation' | 'onRound'>;
  /** Per-improve trace (studies): every candidate source with its moves and round starts. */
  onImprove?: (source: CandidateSource, r: ImproveResult, rounds: Array<{ round: number; key: string; evaluations: number; score: number }>, seconds: number) => void;
  onProgress?: (frac: number, message?: string) => void;
}

/** seedBudget = crude+'s audit budget (P1.3), so v2 never scores below crude+ on a seed it shares. */
export const SOLVE_DEFAULTS = { seedBudget: 60000, gridSeeds: 3, gridBudget: 12000, lpBudget: 20000 };

export type CandidateSource = `seed:${string}` | `improved:${string}` | 'lp' | 'improved:lp';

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
  /** Engine projections (seeds, improves, LP passes and realize). */
  evaluations: number;
  lp: { ran: boolean; stop?: PassesStop; bestPass?: number; passes?: number; frozen?: string[]; seconds: number };
  /** Wall seconds per stage. */
  seconds: { seeds: number; lp: number; improveLp: number; total: number };
}

export const lockHolds = (proj: ProjectionResult, lockAge = -Infinity): boolean =>
  !proj.rows.some((r) => r.ageA < lockAge && r.netSpend > 0 && r.wdTrd > 1);

/** Not running out first, then a strict gain above $1. */
export const better = (a: SolveCandidate, b: SolveCandidate): boolean =>
  a.ranOut !== b.ranOut ? !a.ranOut : a.score > b.score + 1;

/** Stage weights of the progress bar: seeds, LP passes, LP improve. */
const STAGES = [0.35, 0.3, 0.35];
const TICK = 0.005;

export function solve(plan: Plan, opts: SolveOptions = {}): SolveResult {
  const o = { ...SOLVE_DEFAULTS, ...opts };
  const t0 = performance.now();
  let lastFrac = -1;
  const progress = (frac: number, message: string) => {
    if (frac - lastFrac < TICK && frac < 1) return;
    lastFrac = frac;
    o.onProgress?.(frac, message);
  };
  const cands: SolveCandidate[] = [];
  const summaries: CandidateSummary[] = [];
  let evaluations = 0;
  const add = (c: SolveCandidate, extra: Partial<CandidateSummary> = {}) => {
    cands.push(c);
    summaries.push({ source: c.source, score: c.score, ranOut: c.ranOut, valid: c.valid, ...extra });
  };
  const fromImprove = (source: CandidateSource, r: ImproveResult): SolveCandidate =>
    ({ source, windows: r.windows, proj: r.proj, score: r.score, ranOut: r.ranOut, valid: lockHolds(r.proj, o.lockAge) });
  const run = (source: CandidateSource, windows: BlendWindow[], budget: number, at: number, span: number, message: string) => {
    const rounds: Array<{ round: number; key: string; evaluations: number; score: number }> = [];
    const ti = performance.now();
    const r = improve(plan, { windows, source: 'optimizer' }, {
      ...o.moves, maxEvaluations: budget, ...(o.lockAge != null ? { lockPreTaxBeforeAge: o.lockAge } : {}),
      onEvaluation: (n) => progress(at + span * Math.min(1, n / budget), message),
      ...(o.onImprove ? { onRound: (round: number, ws: BlendWindow[], evaluations: number, score: number) => rounds.push({ round, key: JSON.stringify(ws), evaluations, score }) } : {}),
    });
    o.onImprove?.(source, r, rounds, (performance.now() - ti) / 1000);
    evaluations += r.evaluations;
    const c = fromImprove(source, r);
    add(c, { evaluations: r.evaluations, converged: r.converged });
    return c;
  };
  const pick = (pool: SolveCandidate[]) => {
    const valid = pool.some((c) => c.valid) ? pool.filter((c) => c.valid) : pool;
    return valid.reduce((b, c) => (better(c, b) ? c : b));
  };

  // 1–2. Seeds, raw then improved.
  progress(0, 'Scoring starting points…');
  const raw = seeds(plan, o.lockAge).map((s): SolveCandidate => {
    const proj = runProjection(plan, { policy: { windows: s.windows, source: 'optimizer' } });
    evaluations++;
    return { source: `seed:${s.id}`, windows: s.windows, proj, score: proj.endTaxAdjustedReal, ranOut: proj.ranOut, valid: lockHolds(proj, o.lockAge) };
  });
  raw.forEach((c) => add(c));
  const isGrid = (c: SolveCandidate) => c.source.startsWith('seed:split:');
  const grid = raw.filter(isGrid).sort((a, b) => (better(a, b) ? -1 : better(b, a) ? 1 : 0)).slice(0, o.gridSeeds);
  const toImprove: Array<[SolveCandidate, number]> = [...raw.filter((c) => !isGrid(c)).map((c): [SolveCandidate, number] => [c, o.seedBudget]), ...grid.map((c): [SolveCandidate, number] => [c, o.gridBudget])];
  const improvedSeeds = toImprove.map(([c, budget], k) =>
    run(`improved:${c.source.slice('seed:'.length)}`, c.windows, budget, STAGES[0] * (k / toImprove.length), STAGES[0] / toImprove.length, 'Improving starting points…'));
  const tSeeds = performance.now();

  // 3. LP proposal from the best improved seed.
  const reference = pick(improvedSeeds.length ? improvedSeeds : raw);
  const lp: SolveResult['lp'] = { ran: false, seconds: 0 };
  let lpBest: SolveCandidate | null = null;
  if (o.highs && o.lockAge == null && !reference.ranOut) {
    progress(STAGES[0], 'Solving the tax model…');
    const r = linearizationPasses(o.highs, plan, { windows: reference.windows, source: 'optimizer' }, o.passes);
    evaluations += 1 + r.passes.reduce((s, p) => s + p.realizeIters, 0);
    Object.assign(lp, { ran: true, stop: r.stop, bestPass: r.best.pass, passes: r.passes.length, frozen: r.coverage.frozen, seconds: r.seconds });
    if (r.best.pass > 0) {
      lpBest = { source: 'lp', windows: r.best.policy.windows, proj: r.best.proj, score: r.best.score, ranOut: r.best.ranOut, valid: lockHolds(r.best.proj, o.lockAge) };
      add(lpBest);
    }
  }
  const tLp = performance.now();

  // 4. Improve the LP proposal.
  if (lpBest) run('improved:lp', expandPerYear(plan, { windows: lpBest.windows, source: 'optimizer' }), o.lpBudget, STAGES[0] + STAGES[1], STAGES[2], 'Refining the proposal…');
  const tEnd = performance.now();
  progress(1, 'Done');

  return {
    best: pick(cands), candidates: summaries, evaluations, lp,
    seconds: { seeds: (tSeeds - t0) / 1000, lp: (tLp - tSeeds) / 1000, improveLp: (tEnd - tLp) / 1000, total: (tEnd - t0) / 1000 },
  };
}
