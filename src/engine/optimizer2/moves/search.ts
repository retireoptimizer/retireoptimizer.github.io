/** Mutable search state the moves share (redesign P3.2): the current per-year windows, their
 *  projection and score, the evaluation budget, and the strict-accept rule. Lifted from the body of
 *  the optimality audit's `auditPolicy`; `windows[i]` is the window for age `firstAge + i`
 *  (core/years.ts decision range). */
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult, type ProjectionRow } from '../../projection';
import type { Project } from '../rates';

export type MoveKind = 'anchor' | 'shift' | 'polish' | 'jump';

export interface Move {
  kind: MoveKind;
  /** Person A ages whose window the move changed. */
  ages: number[];
  description: string;
  /** Score gain (today's $). */
  gain: number;
}

export interface SearchOptions {
  /** Projection budget; the search stops when it is spent. */
  maxEvaluations: number;
  /** A candidate is adopted only when it beats the current score by more than this (today's $). */
  minGain: number;
  /** No move may raise the pre-tax share of a year before this age above the input's. */
  lockAge: number;
  /** Called after every projection with the running count. */
  onEvaluation?: (evaluations: number) => void;
}

export class Search {
  readonly plan: Plan;
  readonly firstAge: number;
  windows: BlendWindow[];
  proj: ProjectionResult;
  score: number;
  evaluations = 0;
  readonly moves: Move[] = [];
  readonly gainByKind: Record<MoveKind, number> = { anchor: 0, shift: 0, polish: 0, jump: 0 };
  private readonly input: BlendWindow[];
  private readonly o: SearchOptions;

  constructor(plan: Plan, firstAge: number, windows: BlendWindow[], o: SearchOptions) {
    this.plan = plan;
    this.firstAge = firstAge;
    this.o = o;
    this.input = windows;
    this.windows = windows;
    this.proj = this.project(windows);
    this.score = this.proj.endTaxAdjustedReal;
  }

  readonly project: Project = (windows) => {
    this.evaluations++;
    const p = runProjection(this.plan, { policy: { windows, source: 'optimizer' } });
    this.o.onEvaluation?.(this.evaluations);
    return p;
  };

  budgetLeft(): boolean { return this.evaluations < this.o.maxEvaluations; }

  /** Projections left in the budget. */
  remaining(): number { return this.o.maxEvaluations - this.evaluations; }

  row(age: number, p: ProjectionResult = this.proj): ProjectionRow | undefined { return p.rows.find((r) => r.ageA === age); }

  /** The optimizer owns year i's conversion (mode-owned windows carry convAmt undefined). */
  owns(i: number): boolean { return this.windows[i].convAmt != null; }

  withWindow(i: number, w: BlendWindow): BlendWindow[] { return this.windows.map((x, j) => (j === i ? w : x)); }

  /** Score a candidate; adopt it on a strict improvement (not running out beats running out). */
  tryAdopt(cand: BlendWindow[], kind: MoveKind, ages: number[], description: string): boolean {
    if (!this.budgetLeft()) return false;
    if (cand.some((w, i) => w.fromAge < this.o.lockAge && w.pctTraditional > this.input[i].pctTraditional + 1e-9)) return false;
    const p = this.project(cand);
    const s = p.endTaxAdjustedReal;
    const better = this.proj.ranOut && !p.ranOut ? true : (!p.ranOut || this.proj.ranOut) && s > this.score + this.o.minGain;
    if (!better) return false;
    const gain = s - this.score;
    this.windows = cand; this.proj = p; this.score = s;
    this.moves.push({ kind, ages, description, gain });
    this.gainByKind[kind] += gain;
    return true;
  }
}
