/** Improve a policy in the real engine with the audit's moves (redesign P3.2): rounds of
 *  anchor → shift → polish until a full round finds nothing, the round cap, or the evaluation
 *  budget. Every candidate is an engine projection scored by `candidateScore` (end tax-adjusted
 *  value, or minus the shortfall when the plan runs out); only strict
 *  gains above `minGain` are adopted (not running out beats running out), in a fixed order, so the
 *  result is a function of (plan, policy, options).
 *
 *  Mode-owned conversions (convAmt undefined) get no conversion move. With `lockPreTaxBeforeAge`,
 *  no move raises a pre-lock year's pre-tax share above the input's; with `noRoundTrip`, no move
 *  raises the round-trip volume. */
import type { Plan } from '../../../schemas/plan';
import type { BlendPolicy, BlendWindow } from '../../blendPolicy';
import type { ProjectionResult } from '../../projection';
import { decisionYears, expandPerYear } from '../core/years';
import { runAnchors } from './anchor';
import { runJumps } from './jump';
import { runPolish } from './polish';
import { Search, type Move, type MoveKind } from './search';
import { runShifts } from './shift';

export type { Move, MoveKind };

export interface ImproveOptions {
  /** Projection budget. Default 20000 (the audit's). */
  maxEvaluations?: number;
  /** Default 1 (strict accept > $1). */
  minGain?: number;
  /** Default all, in the order anchor → shift → polish → jump. */
  families?: MoveKind[];
  /** Shift moves pair years at most this far apart. Default Infinity. */
  maxShiftDistance?: number;
  /** Default 12. */
  maxRounds?: number;
  lockPreTaxBeforeAge?: number;
  /** No move raises the round-trip volume (search.ts `noRoundTrip`). Default false. */
  noRoundTrip?: boolean;
  /** No move breaks the realized pre-tax lock (search.ts `holdLock`). Default false. */
  holdLock?: boolean;
  /** Score unfunded candidates on end value alone (search.ts `endValueOnly`). Default false. */
  endValueOnly?: boolean;
  /** Called after every projection with this improve's running count. */
  onEvaluation?: (evaluations: number) => void;
  /** Called at the start of every round with the current windows, projection count and score. */
  onRound?: (round: number, windows: BlendWindow[], evaluations: number, score: number) => void;
}

export interface ImproveResult {
  /** One window per decision year. */
  windows: BlendWindow[];
  proj: ProjectionResult;
  score: number;
  ranOut: boolean;
  baseScore: number;
  baseRanOut: boolean;
  gainByKind: Record<MoveKind, number>;
  moves: Move[];
  /** Budget units (projections plus memo hits). */
  evaluations: number;
  /** Engine projections actually run. */
  projections: number;
  /** A full round found nothing (false: the budget or round cap stopped it). */
  converged: boolean;
}

export const IMPROVE_DEFAULTS = { maxEvaluations: 20000, minGain: 1, maxRounds: 12 };

export function improve(plan: Plan, policy: BlendPolicy, opts: ImproveOptions = {}): ImproveResult {
  const o = { ...IMPROVE_DEFAULTS, ...opts };
  const families = new Set<MoveKind>(o.families ?? ['anchor', 'shift', 'polish', 'jump']);
  const s = new Search(plan, decisionYears(plan).from, expandPerYear(plan, policy), {
    maxEvaluations: o.maxEvaluations, minGain: o.minGain, lockAge: o.lockPreTaxBeforeAge ?? -Infinity,
    ...(o.noRoundTrip ? { noRoundTrip: true } : {}),
    ...(o.holdLock ? { holdLock: true } : {}),
    ...(o.endValueOnly ? { endValueOnly: true } : {}),
    ...(o.onEvaluation ? { onEvaluation: o.onEvaluation } : {}),
  });
  const baseScore = s.score, baseRanOut = s.proj.ranOut;
  let converged = false;
  for (let round = 0; round < o.maxRounds && s.budgetLeft(); round++) {
    o.onRound?.(round, s.windows, s.evaluations, s.score);
    let improved = false;
    if (families.has('anchor')) improved = runAnchors(s) || improved;
    if (families.has('shift')) improved = runShifts(s, o.maxShiftDistance) || improved;
    if (families.has('polish')) improved = runPolish(s) || improved;
    if (families.has('jump')) improved = runJumps(s) || improved;
    if (!improved && s.budgetLeft()) { converged = true; break; }
  }
  return {
    windows: s.windows, proj: s.proj, score: s.score, ranOut: s.proj.ranOut, baseScore, baseRanOut,
    gainByKind: s.gainByKind, moves: s.moves, evaluations: s.evaluations, projections: s.projections, converged,
  };
}
