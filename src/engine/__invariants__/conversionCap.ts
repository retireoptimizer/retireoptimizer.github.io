import type { Plan } from '../../schemas/plan';
import type { ProjectionResult, ProjectionRow } from '../projection';
import { findWindow, type BlendPolicy } from '../blendPolicy';
import { law } from '../law';
import { ceilingBracketIndex } from '../law/ceiling';
import type { FilingStatus } from '../filingStatus';

/**
 * Bracket-fill conversion cap (docs/conversion-cap/design.md §2): in every year the plan's
 * bracket-fill mode sizes, taxable ordinary income (ordIncome − stdDeduction, which already
 * holds the senior bonus and the non-itemizer charity deduction) stays at or under the bracket
 * top for that year's filing status, and fills it unless pre-tax money ran out.
 */

const brackets = (fs: FilingStatus) => (fs === 'MFJ' ? law().fedBracketsMFJ : law().fedBracketsSingle);

/** The stored ceiling mapped by bracket index from the status it was entered under (MFJ when the
 *  plan has person B) to the year's status (design §6.3). */
export function bracketTopFor(stored: number, basis: FilingStatus, fs: FilingStatus): number {
  // A stored top is a bracket ID in the session's law (2027 law-year plan, D4).
  const i = ceilingBracketIndex(stored, basis);
  if (i !== undefined) return brackets(fs)[i][0];
  if (basis === fs) return stored;
  const from = brackets(basis);
  const idx = from.findIndex(([top]) => top >= stored);
  const to = brackets(fs);
  return to[Math.min(idx < 0 ? to.length - 1 : idx, to.length - 1)][0];
}

/** Years the plan's bracket-fill mode sizes: mode-owned bracket-fill, someone retired, inside the
 *  window (keyed on ageA, as conversion.ts is), and no `convAmt` on the active policy window. */
export function bracketFillYears(plan: Plan, proj: ProjectionResult, policy?: BlendPolicy): ProjectionRow[] {
  const c = plan.conversion;
  if (c.mode !== 'bracket-fill' || (c.optimize ?? true)) return [];
  const pol = policy ?? plan.customPolicy;
  return proj.rows.filter((r) => {
    const retired = r.ageA >= plan.personA.retirementAge
      || (plan.personB != null && r.ageB !== undefined && r.ageB >= plan.personB.retirementAge);
    if (!retired || r.ageA < c.startAge || r.ageA > c.endAge) return false;
    const w = pol ? findWindow(pol, r.ageA) : undefined;
    return !w || w.convAmt == null;
  });
}

export interface CapCheck {
  row: ProjectionRow;
  /** Taxable ordinary income minus the bracket top (nominal $; > 0 is over). */
  excess: number;
}

/** Over: a conversion was made and taxable ordinary income ends above the top. Under: the top
 *  was not reached although pre-tax money remained and no same-year Roth draw nets the headroom
 *  (design §6.5). Tolerance $1 nominal. */
export function capViolations(plan: Plan, proj: ProjectionResult, policy?: BlendPolicy): { over: CapCheck[]; under: CapCheck[] } {
  const basis: FilingStatus = plan.personB ? 'MFJ' : 'Single';
  const over: CapCheck[] = [], under: CapCheck[] = [];
  for (const row of bracketFillYears(plan, proj, policy)) {
    const top = bracketTopFor(plan.conversion.bracketCeiling, basis, row.filingStatus) * row.inflationFactor;
    const excess = row.ordIncome - row.stdDeduction - top;
    if (row.rothConv > 1 && excess > 1) over.push({ row, excess });
    else if (excess < -1 && row.endTraditional > 1 && row.wdRth <= 1) under.push({ row, excess });
  }
  return { over, under };
}
