/** Crude+ seeds (redesign P3.2, from the Phase 1 crude+ solve `__scorecard__/crude/`): fixed
 *  starting points that always run beside the LP proposal, so v2 is never worse than crude+.
 *
 *  - Three constant splits (all taxable, all pre-tax, all Roth), no conversions when owned.
 *  - The constant-split grid in eighths (v1's coarse grid; added at P3.2 because v1's basins on
 *    mode-owned plans are three-bucket blends no pure split or preset reaches).
 *  - v1's screens, materialized into per-year windows: the 4 withdrawal presets and bracketfill at
 *    both v1 ceilings (12% / 22% tops), with no conversions when owned (else the plan's mode);
 *    owned only: taxable-first with bracket-fill conversions to the 12%, 22% and 24% tops.
 *
 *  Windows cover the decision years (core/years.ts). From the plan alone, never customPolicy or a
 *  previous result: output = f(plan, goal). With `lockAge`, pre-lock pre-tax shares move to Roth
 *  (v1's Earliest Retire clamp). Duplicates are dropped, first kept. */
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { y2026 } from '../../law';
import { optimizerOwnsConversions } from '../../strategy/optimizerInput';
import { decisionYears } from '../core/years';

export interface Seed { id: string; windows: BlendWindow[] }

export const SEED_SPLITS = {
  taxable: { pctTaxable: 1, pctTraditional: 0, pctRoth: 0 },
  pretax: { pctTaxable: 0, pctTraditional: 1, pctRoth: 0 },
  roth: { pctTaxable: 0, pctTraditional: 0, pctRoth: 1 },
} as const;

/** Ceilings are written into seed plans, so they are the canonical 2026 tops (bracket IDs the
 *  projection maps to the session's law, 2027 law-year plan D4). */
const TOP = (i: number) => y2026.values.fedBracketsMFJ![i][0];
/** optimizer.ts BF_WITHDRAWAL_CEILINGS (copied: not exported). */
const WD_CEILINGS = [TOP(1), TOP(2)];
const CONV_CEILINGS = [TOP(1), TOP(2), TOP(3)];
const PRESETS = ['taxfirst', 'rothfirst', 'tradfirst', 'proportional'] as const;

/** Constant-split grid step (v1's coarse grid is in eighths). */
export const GRID_STEP = 1 / 8;

type Split = { pctTaxable: number; pctTraditional: number; pctRoth: number };

/** The three pure splits, then every split on the GRID_STEP simplex (taxable, then pre-tax
 *  ascending), each constant over the decision years. */
function constantSplits(plan: Plan, owns: boolean): Seed[] {
  const { from, to } = decisionYears(plan);
  const n = Math.round(1 / GRID_STEP);
  const grid: Array<[string, Split]> = [];
  for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) {
    grid.push([`split:${a}/${b}/${n - a - b}`, { pctTaxable: a / n, pctTraditional: b / n, pctRoth: (n - a - b) / n }]);
  }
  return [...Object.entries(SEED_SPLITS), ...grid].map(([id, s]) => {
    const windows: BlendWindow[] = [];
    for (let age = from; age <= to; age++) windows.push({ fromAge: age, toAge: age, ...s, convAmt: owns ? 0 : undefined });
    return { id, windows };
  });
}

/** Per-year windows reproducing a projection's withdrawal mix (and, when owned, its conversions). */
function materialize(plan: Plan, proj: ProjectionResult, owns: boolean): BlendWindow[] {
  const { from, to } = decisionYears(plan);
  const out: BlendWindow[] = [];
  for (let age = from; age <= to; age++) {
    const r = proj.rows.find((x) => x.ageA === age);
    const total = r ? r.wdTax + r.wdTrd + r.wdRth : 0;
    const split = r && total > 0
      ? { pctTaxable: r.wdTax / total, pctTraditional: r.wdTrd / total, pctRoth: r.wdRth / total }
      : SEED_SPLITS.taxable;
    out.push({ fromAge: age, toAge: age, ...split, convAmt: owns ? (r ? Math.round(r.rothConv / r.inflationFactor) : 0) : undefined });
  }
  return out;
}

function screens(plan: Plan, owns: boolean): Seed[] {
  const base: Plan = {
    ...plan,
    customPolicy: undefined,
    conversion: owns ? { ...plan.conversion, mode: 'off', optimize: false } : plan.conversion,
  };
  const list: Array<[string, Plan]> = [
    ...PRESETS.map((withdrawalStrategy): [string, Plan] => [withdrawalStrategy, { ...base, withdrawalStrategy }]),
    ...WD_CEILINGS.map((withdrawalBracketCeiling): [string, Plan] =>
      [`bracketfill-${withdrawalBracketCeiling}`, { ...base, withdrawalStrategy: 'bracketfill', withdrawalBracketCeiling }]),
    ...(owns ? CONV_CEILINGS.map((bracketCeiling): [string, Plan] => [`convfill-${bracketCeiling}`, {
      ...base, withdrawalStrategy: 'taxfirst',
      conversion: { ...plan.conversion, mode: 'bracket-fill', optimize: false, bracketCeiling },
    }]) : []),
  ];
  return list.map(([id, p]) => ({ id: `screen:${id}`, windows: materialize(plan, runProjection(p), owns) }));
}

/** Pre-lock years moved off pre-tax (share to Roth). */
export const applyLock = (ws: BlendWindow[], lockAge = -Infinity): BlendWindow[] =>
  ws.map((w) => (w.fromAge < lockAge && w.pctTraditional > 0 ? { ...w, pctTraditional: 0, pctRoth: w.pctRoth + w.pctTraditional } : w));

export function seeds(plan: Plan, lockAge?: number): Seed[] {
  const owns = optimizerOwnsConversions(plan.conversion);
  const all = [...constantSplits(plan, owns), ...screens(plan, owns)].map((s) => ({ ...s, windows: applyLock(s.windows, lockAge) }));
  const seen = new Set<string>();
  return all.filter((s) => { const k = JSON.stringify(s.windows); return !seen.has(k) && !!seen.add(k); });
}
