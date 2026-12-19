/** Mutable search state the moves share (redesign P3.2): the current per-year windows, their
 *  projection and score, the evaluation budget, and the strict-accept rule. Lifted from the body of
 *  the optimality audit's `auditPolicy`; `windows[i]` is the window for age `firstAge + i`
 *  (core/years.ts decision range). */
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult, type ProjectionRow } from '../../projection';
import { drawsEarly } from '../../earlyWithdrawal';
import { measureRates, type MarginalRates, type Project } from '../rates';
import { candidateScore } from '../core/score';

export type MoveKind = 'anchor' | 'shift' | 'polish' | 'jump';

export interface Move {
  kind: MoveKind;
  /** Person A ages whose window the move changed. */
  ages: number[];
  description: string;
  /** Score gain (today's $). */
  gain: number;
  /** This search's projection count when the move was adopted. */
  at: number;
}

export interface SearchOptions {
  /** Projection budget; the search stops when it is spent. */
  maxEvaluations: number;
  /** A candidate is adopted only when it beats the current score by more than this (today's $). */
  minGain: number;
  /** No move may raise the pre-tax share of a year before this age above the input's. */
  lockAge: number;
  /** No move may raise the round-trip volume above the current policy's (Earliest Retire with
   *  owned conversions, P5.8): a clean policy stays clean, a dirty one never gets dirtier. */
  noRoundTrip?: boolean;
  /** No move may raise the projection's early-withdrawal volume (`earlyVolume`: draws that pay the
   *  pre-59½ penalty, realized, so a fallback draw when the other buckets run dry counts, as in
   *  `lockHolds`): a policy that avoids early draws keeps avoiding them, one that cannot never draws
   *  more. The policy-share lock alone allows them. */
  holdLock?: boolean;
  /** Score unfunded candidates on end value alone, not the shortfall (`candidateScore`). */
  endValueOnly?: boolean;
  /** Called after every projection with the running count. */
  onEvaluation?: (evaluations: number) => void;
}

/** Round-trip volume, nominal $: Σ min(conversion, Roth draw) over years with both above $1
 *  (canonicalize's round-trip test). */
export function roundTripVolume(p: ProjectionResult): number {
  let v = 0;
  for (const r of p.rows) if (r.rothConv > 1 && r.wdRth > 1) v += Math.min(r.rothConv, r.wdRth);
  return v;
}

/** Early-withdrawal volume, nominal $: Σ pre-tax and Roth drawn subject to the pre-59½ penalty, over
 *  rows above $1 of dust (`drawsEarly`). */
export function earlyVolume(p: ProjectionResult): number {
  let v = 0;
  for (const r of p.rows) if (drawsEarly(r)) v += r.earlyWdPreTax + r.earlyWdRoth;
  return v;
}

export class Search {
  readonly plan: Plan;
  readonly firstAge: number;
  windows: BlendWindow[];
  proj: ProjectionResult;
  score: number;
  /** Budget units: projections plus memo hits (each hit stands for the projection it repeats). */
  evaluations = 0;
  /** Engine projections actually run. */
  projections = 0;
  readonly moves: Move[] = [];
  readonly gainByKind: Record<MoveKind, number> = { anchor: 0, shift: 0, polish: 0, jump: 0 };
  private readonly input: BlendWindow[];
  private readonly o: SearchOptions;
  /** Candidates rejected at the current windows (cleared on adopt), keyed by their difference from
   *  them. A round that finds nothing re-tries the previous round's tail at the same windows; a hit
   *  is that same rejection, so it still counts against the budget and the trajectory is unchanged. */
  private rejected = new Set<string>();
  /** `measureRates` at the current windows and the projections it cost (cleared on adopt). */
  private ratesMemo: { rates: Map<number, MarginalRates>; evaluations: number } | null = null;
  /** Round-trip volume of the current projection (`noRoundTrip` only). */
  private rtVolume = 0;
  private earlyVol = 0;

  constructor(plan: Plan, firstAge: number, windows: BlendWindow[], o: SearchOptions) {
    this.plan = plan;
    this.firstAge = firstAge;
    this.o = o;
    this.input = windows;
    this.windows = windows;
    this.proj = this.project(windows);
    this.score = candidateScore(this.proj, o.endValueOnly);
    if (o.noRoundTrip) this.rtVolume = roundTripVolume(this.proj);
    if (o.holdLock) this.earlyVol = earlyVolume(this.proj);
  }

  readonly project: Project = (windows) => {
    this.evaluations++;
    this.projections++;
    const p = runProjection(this.plan, { policy: { windows, source: 'optimizer' } });
    this.o.onEvaluation?.(this.evaluations);
    return p;
  };

  /** Counts `n` budget units without projecting (a memo hit repeats work already done here). */
  private count(n: number): void {
    for (let k = 0; k < n; k++) { this.evaluations++; this.o.onEvaluation?.(this.evaluations); }
  }

  /** Marginal rates at the current windows (rates.ts), measured once per state. */
  rates(): Map<number, MarginalRates> {
    if (this.ratesMemo) { this.count(this.ratesMemo.evaluations); return this.ratesMemo.rates; }
    const before = this.evaluations;
    const rates = measureRates(this.windows, this.proj, this.firstAge, this.project);
    this.ratesMemo = { rates, evaluations: this.evaluations - before };
    return rates;
  }

  budgetLeft(): boolean { return this.evaluations < this.o.maxEvaluations; }

  /** Projections left in the budget. */
  remaining(): number { return this.o.maxEvaluations - this.evaluations; }

  row(age: number, p: ProjectionResult = this.proj): ProjectionRow | undefined { return p.rows.find((r) => r.ageA === age); }

  /** The optimizer owns year i's conversion (mode-owned windows carry convAmt undefined). */
  owns(i: number): boolean { return this.windows[i].convAmt != null; }

  withWindow(i: number, w: BlendWindow): BlendWindow[] { return this.windows.map((x, j) => (j === i ? w : x)); }

  /** Exact key of a candidate relative to the current windows: the windows that differ, by value. */
  private diffKey(cand: BlendWindow[]): string {
    let k = '';
    for (let i = 0; i < cand.length; i++) {
      const a = cand[i], b = this.windows[i];
      if (a === b || (a.fromAge === b.fromAge && a.toAge === b.toAge && a.pctTaxable === b.pctTaxable
        && a.pctTraditional === b.pctTraditional && a.pctRoth === b.pctRoth && a.convAmt === b.convAmt)) continue;
      k += `${i}:${a.fromAge},${a.toAge},${a.pctTaxable},${a.pctTraditional},${a.pctRoth},${a.convAmt};`;
    }
    return k;
  }

  /** Score a candidate; adopt it on a strict improvement (not running out beats running out). */
  tryAdopt(cand: BlendWindow[], kind: MoveKind, ages: number[], description: string): boolean {
    if (!this.budgetLeft()) return false;
    if (cand.some((w, i) => w.fromAge < this.o.lockAge && w.pctTraditional > this.input[i].pctTraditional + 1e-9)) return false;
    const key = this.diffKey(cand);
    if (this.rejected.has(key)) { this.count(1); return false; }
    const p = this.project(cand);
    const s = candidateScore(p, this.o.endValueOnly);
    const better = this.proj.ranOut && !p.ranOut ? true : (!p.ranOut || this.proj.ranOut) && s > this.score + this.o.minGain;
    const rtVolume = this.o.noRoundTrip ? roundTripVolume(p) : 0;
    const earlyVol = this.o.holdLock ? earlyVolume(p) : 0;
    const lockBroken = earlyVol > this.earlyVol + 1;
    if (!better || rtVolume > this.rtVolume + 1 || lockBroken) { this.rejected.add(key); return false; }
    const gain = s - this.score;
    this.rtVolume = rtVolume;
    this.earlyVol = earlyVol;
    this.windows = cand; this.proj = p; this.score = s;
    this.rejected = new Set();
    this.ratesMemo = null;
    this.moves.push({ kind, ages, description, gain, at: this.evaluations });
    this.gainByKind[kind] += gain;
    return true;
  }
}
