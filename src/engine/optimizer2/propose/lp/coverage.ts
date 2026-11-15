/** What the LP models exactly and what enters as frozen reference constants (D8), per run.
 *
 *  `exact`: the model's own pieces. `frozen`: plan features detected on the plan (and reference
 *  policy) that enter only through the per-year residuals (`YearConstants.resid`), plus pieces the
 *  model freezes outright (`frozenKinds`, e.g. ACA). `residual`: the largest |residual| per channel,
 *  so a run shows how much of each year the model takes on trust. */
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy } from '../../../blendPolicy';
import type { ProjectionRow } from '../../../projection';
import { resolveTipsLadder } from '../../../tipsLadder';
import type { FrozenKind, PlanConstants, YearResiduals } from './constants';

export type FrozenFeature = 'hsa' | 'tips' | 'qcd' | 'lumpSum' | 'inherited' | 'aca' | 'tradCap';

export const EXACT_PIECES = [
  'balances', 'rmd', 'dividends', 'brackets', 'deduction', 'taxableSS', 'ltcg', 'irmaa', 'niit', 'seniorBonus', 'stateTax',
] as const;

export interface Coverage {
  exact: readonly string[];
  frozen: FrozenFeature[];
  frozenKinds: FrozenKind[];
  residual: Record<keyof YearResiduals, number>;
}

/** Plan features the model represents only through frozen residuals. `rows` (the reference
 *  projection) detects ACA in use; `policy` detects pre-tax caps. */
export function frozenFeatures(plan: Plan, opts: { rows?: ProjectionRow[]; policy?: BlendPolicy } = {}): FrozenFeature[] {
  const out: FrozenFeature[] = [];
  const pfs = [plan.portfolio.personA, plan.portfolio.personB].filter((p) => p !== undefined);
  if (pfs.some((p) => (p.hsa ?? 0) > 0 || (p.hsaContribution ?? 0) > 0)) out.push('hsa');
  if (resolveTipsLadder(plan.portfolio, new Date().getFullYear())) out.push('tips');
  if (plan.expenseStreams.some((e) => e.category === 'charitable')) out.push('qcd');
  const events = plan.lumpSumEvents ?? [];
  if (events.some((e) => e.bucket === 'taxable')) out.push('lumpSum');
  if (events.some((e) => e.bucket !== 'taxable')) out.push('inherited');
  if (opts.rows ? opts.rows.some((r) => r.acaPremium > 0) : plan.assumptions.modelACA === true) out.push('aca');
  if (opts.policy?.windows.some((w) => w.tradCap != null)) out.push('tradCap');
  return out;
}

export function coverage(plan: Plan, c: PlanConstants, frozenKinds: FrozenKind[], opts: { rows?: ProjectionRow[]; policy?: BlendPolicy } = {}): Coverage {
  const residual = Object.fromEntries(
    (Object.keys(c.years[0]?.resid ?? {}) as Array<keyof YearResiduals>).map((k) => [k, Math.max(0, ...c.years.map((y) => Math.abs(y.resid[k])))]),
  ) as Record<keyof YearResiduals, number>;
  return { exact: EXACT_PIECES, frozen: frozenFeatures(plan, opts), frozenKinds, residual };
}
