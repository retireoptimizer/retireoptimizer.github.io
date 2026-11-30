/** v2 certificate (redesign §2, P4.4): how much confidence the shipped policy carries, measured with
 *  v2's own seeds, moves and rates (never the scorecard's verifier, §1.5). Diagnostic only: not
 *  persisted, not part of the metric. All dollar fields are engine `endTaxAdjustedReal` (today's $)
 *  on the plan the policy is scored on (Max Spending: at the shipped spend; Earliest Retire: at the
 *  answer age).
 *
 *  - `gapBound`: what one budgeted round of v2's moves (anchor, shift, polish) still gains from the
 *    shipped policy while meeting the goal. Measured, not adopted. ≥ 0; 0 = locally optimal under the
 *    moves at that budget. The moves hold the lock in the policy only (an exhausted bucket can still
 *    refill from pre-tax), so a round that ends breaking the lock in a row reports 0. A cheap
 *    stand-in for the verifier's G4 gap; it can include gains the contract forbids (a round-trip).
 *  - `floorMargin`: best raw constant-split / preset seed that meets the goal (`seeds`; funded, the
 *    lock in every row, the legacy floor) − metric. > 0 means a hand-set policy beats the result
 *    (G5). No seed meets the goal: −metric (a floor of $0).
 *  - `seedSpread`: range of the top three improved candidates of the solve behind the shipped policy
 *    (start agreement, G6). Max Spending: its seed stage, at the amortization level.
 *  - `inversions`: bracket inversions on the shipped policy (`rates.ts`): years where moving
 *    ordinary income to another year would cost less by the measured marginal rates (ignores
 *    growth, so some are justified).
 *  - `lpBound` (Max End and Earliest Retire, only when the LP ran with no frozen features): the
 *    best LP pass's MILP dual bound. A bound on the model inside that pass's trust region at its
 *    linearization, not on the engine; `lpBound − metric` is the model-side gap (spec G3). */
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection, type ProjectionResult } from '../projection';
import { improve } from './moves/improve';
import { lockHolds } from './core/solve';
import { seeds } from './propose/seeds';
import { bracketInversions, measureRates } from './rates';
import type { CandidateSummary, SolveResult } from './core/solve';
import { decisionYears, expandPerYear } from './core/years';

export interface Certificate {
  lpBound?: number;
  gapBound: number;
  inversions: number;
  floorMargin: number;
  seedSpread: number;
}

export interface CertifyInput {
  /** The plan the shipped policy is scored on. */
  plan: Plan;
  windows: BlendWindow[];
  proj: ProjectionResult;
  /** Pre-59½ lock (`SolveOptions.lockAge`): candidates must draw nothing early. */
  lockAge?: number;
  /** End value floor (Max Spending). */
  legacy?: number;
  /** Candidates of the solve behind the shipped policy. */
  candidates: CandidateSummary[];
  /** That solve's LP summary; absent for Max Spending. */
  lp?: SolveResult['lp'];
}

export interface CertifyOptions {
  /** Projections for the gap round. */
  gapBudget?: number;
}

export const CERTIFY_DEFAULTS = { gapBudget: 2000 };

export interface CertifyResult { certificate: Certificate; evaluations: number; seconds: number }

export function certify(input: CertifyInput, opts: CertifyOptions = {}): CertifyResult {
  const o = { ...CERTIFY_DEFAULTS, ...opts };
  const t0 = performance.now();
  const { plan, proj } = input;
  const metric = proj.endTaxAdjustedReal;
  const windows = expandPerYear(plan, { windows: input.windows, source: 'optimizer' });
  let evaluations = 0;
  const project = (ws: BlendWindow[]) => {
    evaluations++;
    return runProjection(plan, { policy: { windows: ws, source: 'optimizer' } });
  };

  // Local gap: one round of the moves, not adopted.
  const r = improve(plan, { windows, source: 'optimizer' }, {
    families: ['anchor', 'shift', 'polish'], maxRounds: 1, maxEvaluations: o.gapBudget,
    ...(input.lockAge != null ? { lockPreTaxBeforeAge: input.lockAge, holdLock: true } : {}),
  });
  evaluations += r.evaluations;
  const meets = (p: ProjectionResult) =>
    !p.ranOut && lockHolds(p, input.lockAge) && (input.legacy == null || p.endTaxAdjustedReal >= input.legacy);
  const gapBound = meets(r.proj) ? Math.max(0, r.score - metric) : 0;

  // Floor: raw seeds that meet the goal.
  const floor = seeds(plan, input.lockAge).map((s) => project(s.windows)).filter(meets)
    .reduce((b, p) => Math.max(b, p.endTaxAdjustedReal), 0);
  const floorMargin = floor - metric;

  // Start agreement: the top three improved candidates that hold the goal's lock and fund the plan.
  const top = input.candidates.filter((c) => c.source.startsWith('improved:') && c.valid && !c.ranOut).map((c) => c.score).sort((a, b) => b - a);
  const seedSpread = top.length ? top[0] - top[Math.min(2, top.length - 1)] : 0;

  const inversions = bracketInversions(measureRates(windows, proj, decisionYears(plan).from, project)).length;

  const lp = input.lp;
  const lpBound = lp?.ran && lp.bound != null && (lp.frozen?.length ?? 0) === 0 ? lp.bound : undefined;

  return {
    certificate: { ...(lpBound != null ? { lpBound } : {}), gapBound, inversions, floorMargin, seedSpread },
    evaluations,
    seconds: (performance.now() - t0) / 1000,
  };
}
