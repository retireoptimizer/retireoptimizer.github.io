/** Anchor move (lifted from the optimality audit): land a year exactly on a tax kink (deduction,
 *  bracket tops, 0% LTCG top, IRMAA tiers, ACA 400% FPL) by resizing its conversion or its pre-tax
 *  draw. */
import type { Plan } from '../../../schemas/plan';
import type { ProjectionRow } from '../../projection';
import { federalPovertyLevel } from '../../aca';
import {
  FED_BRACKETS_MFJ, FED_BRACKETS_SINGLE, LTCG_BRACKETS_MFJ, LTCG_BRACKETS_SINGLE, IRMAA_TIERS_MFJ, IRMAA_TIERS_SINGLE,
} from '../../taxConstants';
import type { BlendWindow } from '../../blendPolicy';
import { shiftSplit, type Bucket } from './split';
import type { Search } from './search';

/** Nominal $ below a kink that anchors aim for; corrections stop within half of it. */
export const KINK_MARGIN = 20;

export interface Anchor {
  label: string;
  /** Current value of the targeted quantity, nominal $. */
  metric: (r: ProjectionRow) => number;
  /** Target value, nominal $. */
  target: number;
}

/** Tax kinks for one year, as targets on that year's row. Kinks are approached from below by
 *  KINK_MARGIN so the landing year's last dollar is taxed at the lower rate. */
export function anchorsFor(plan: Plan, r: ProjectionRow): Anchor[] {
  const f = r.inflationFactor;
  const single = r.filingStatus === 'Single';
  const ordTaxable = (x: ProjectionRow) => x.ordIncome - x.stdDeduction;
  const allTaxable = (x: ProjectionRow) => x.magi - x.stdDeduction;
  const out: Anchor[] = [{ label: 'standard deduction', metric: ordTaxable, target: -KINK_MARGIN }];
  for (const [top, rate] of single ? FED_BRACKETS_SINGLE : FED_BRACKETS_MFJ) {
    if (!Number.isFinite(top) || rate > 0.24) continue;
    out.push({ label: `${Math.round(rate * 100)}% bracket top`, metric: ordTaxable, target: top * f - KINK_MARGIN });
  }
  const ltcg0 = (single ? LTCG_BRACKETS_SINGLE : LTCG_BRACKETS_MFJ)[0][0];
  if (r.ltcg > 0) out.push({ label: '0% LTCG top', metric: allTaxable, target: ltcg0 * f - KINK_MARGIN });
  if (r.ageA >= 63) {
    for (const t of (single ? IRMAA_TIERS_SINGLE : IRMAA_TIERS_MFJ).slice(0, 3)) {
      out.push({ label: `IRMAA tier $${Math.round(t.magiTop / 1000)}K`, metric: (x) => x.magi, target: t.magiTop * f - 100 });
    }
  }
  if (plan.assumptions.modelACA && r.acaPremium > 0) {
    const fpl = federalPovertyLevel(plan.assumptions.acaHouseholdSize);
    out.push({ label: 'ACA 400% FPL', metric: (x) => x.acaMagi, target: 4 * fpl * f - 100 });
  }
  return out;
}

/** Resize year i so `anchor.metric` lands on target. The engine's response is not 1:1 (tax gross-up,
 *  SS taxability), so correct up to 3 times on the trial projection's own row before scoring. */
function anchorYear(s: Search, i: number, anchor: Anchor, lever: 'conv' | Bucket): boolean {
  const age = s.firstAge + i;
  let cand = s.windows;
  let row = s.row(age);
  if (!row) return false;
  for (let iter = 0; iter < 3; iter++) {
    const delta = anchor.target - anchor.metric(row);
    if (Math.abs(delta) < KINK_MARGIN / 2) break;
    const w = cand[i];
    let next: BlendWindow | null;
    if (lever === 'conv') {
      next = { ...w, convAmt: Math.max(0, Math.round((w.convAmt ?? 0) + delta / row.inflationFactor)) };
    } else {
      const wd = row.wdTax + row.wdTrd + row.wdRth;
      if (wd < 1) return false;
      next = shiftSplit(w, delta / wd, lever);
    }
    if (!next) return false;
    const n = next;
    cand = cand.map((x, j) => (j === i ? n : x));
    if (!s.budgetLeft()) return false;
    row = s.row(age, s.project(cand));
    if (!row) return false;
  }
  if (cand === s.windows) return false;
  const leverLabel = lever === 'conv' ? 'conversion' : `pre-tax draw (offset from ${lever})`;
  return s.tryAdopt(cand, 'anchor', [age], `age ${age}: ${leverLabel} sized to ${anchor.label}`);
}

export function runAnchors(s: Search): boolean {
  let improved = false;
  for (let i = 0; i < s.windows.length && s.budgetLeft(); i++) {
    const row = s.row(s.firstAge + i);
    if (!row || row.begTraditional < 1000) continue;
    for (const a of anchorsFor(s.plan, row)) {
      if (s.owns(i) && anchorYear(s, i, a, 'conv')) improved = true;
      for (const b of ['roth', 'taxable'] as const) if (anchorYear(s, i, a, b)) improved = true;
    }
  }
  return improved;
}
