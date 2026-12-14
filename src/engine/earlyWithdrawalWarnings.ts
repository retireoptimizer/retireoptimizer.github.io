import type { Plan } from '../schemas/plan';
import type { ProjectionRow } from './projection';
import type { PlanWarning } from './planWarnings';
import { past59Half } from './earlyWithdrawal';
import { fmtFull } from '../lib/format';
import { asOfYear } from './asOf';

/** Pre-59½ warnings that need the projection rows (P7.0 step 4). */

/** Ages as runs of consecutive years: "at 59", "from 59 to 61", "at 59 and at 65", "from 55 to 58 and at 65". */
export function ageRuns(ages: number[]): string {
  const runs: Array<[number, number]> = [];
  for (const a of ages) {
    const last = runs[runs.length - 1];
    if (last && a === last[1] + 1) last[1] = a; else runs.push([a, a]);
  }
  const parts = runs.map(([lo, hi]) => (lo === hi ? `at ${lo}` : `from ${lo} to ${hi}`));
  return parts.length <= 1 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}
const span = ageRuns;

/** True when someone is under 59½ in the first year: only then can any of these warnings fire. */
export function earlyRuleApplies(plan: Plan, startYear = asOfYear()): boolean {
  const ageOf = (dob: string) => startYear - parseInt(dob.slice(0, 4), 10);
  return !past59Half(plan.personA.dob, ageOf(plan.personA.dob))
    || (!!plan.personB && !past59Half(plan.personB.dob, ageOf(plan.personB.dob)));
}

/** Withdrawals that pay the 10% early-withdrawal penalty. The wording follows who chose them: the user's
 *  own strategy (warn), the optimizer told to avoid them that could not (warn), or the optimizer allowed
 *  to pay it because it scores better (info). An out-of-date optimizer result says nothing: the option
 *  may have changed since it ran, and the result is flagged for a re-run anyway. */
export function earlyDrawWarning(plan: Plan, rows: ProjectionRow[], opts: { staleResult?: boolean } = {}): PlanWarning | null {
  const years = rows.filter((r) => r.earlyWdPenalty > 0);
  if (years.length === 0) return null;
  const total = fmtFull(Math.round(years.reduce((s, r) => s + r.earlyWdPenalty / r.inflationFactor, 0)));
  const when = span(years.map((r) => r.ageA));
  if (plan.customPolicy?.source !== 'optimizer') {
    return {
      id: 'early-withdrawal',
      severity: 'warn',
      message: `Your strategy withdraws from retirement accounts before 59½ ${when}, which costs a 10% penalty (about ${total} in today's dollars). "Optimize for me" avoids these withdrawals unless you allow them.`,
    };
  }
  if (opts.staleResult) return null;
  if (!plan.allowEarlyWithdrawals) {
    return {
      id: 'early-withdrawal',
      severity: 'warn',
      message: `No strategy pays for your spending ${when} without withdrawing from retirement accounts before 59½, so the plan pays a 10% penalty (about ${total} in today's dollars).`,
    };
  }
  return {
    id: 'early-withdrawal',
    severity: 'info',
    message: `The optimizer withdraws from retirement accounts before 59½ ${when} and pays the 10% penalty (about ${total} in today's dollars) because the plan comes out ahead. Uncheck "Allow withdrawals before 59½" to avoid them.`,
  };
}

/** Roth drawn before 59½ with no contributions entered: the engine treats it all as contributions (no
 *  penalty), which is optimistic when part of it is growth. Years where no living person is past 59½,
 *  inherited Roth money excluded. */
export function rothBasisNote(plan: Plan, rows: ProjectionRow[]): PlanWarning | null {
  const pf = plan.portfolio;
  if (pf.personA.rothBasis != null || pf.personB?.rothBasis != null) return null;
  const past = (dob: string | undefined, age: number | undefined, alive: boolean) =>
    alive && dob !== undefined && age !== undefined && past59Half(dob, age);
  const years = rows.filter((r) => {
    if (r.wdRth - r.inheritedRothFromWd <= 1) return false;
    const aliveA = r.ageA <= plan.personA.planThroughAge;
    const aliveB = !!plan.personB && r.ageB !== undefined && r.ageB <= plan.personB.planThroughAge;
    return !past(plan.personA.dob, r.ageA, aliveA) && !past(plan.personB?.dob, r.ageB, aliveB);
  });
  if (years.length === 0) return null;
  return {
    id: 'roth-basis',
    severity: 'info',
    message: `The plan withdraws from Roth before 59½ ${span(years.map((r) => r.ageA))}. These withdrawals are assumed to be your own contributions, which come out penalty-free; any part that is growth would cost a 10% penalty. To check, enter your Roth contributions under the Roth balance in Portfolio.`,
  };
}

/** All pre-59½ warnings that need the projection rows. */
export function computeEarlyWithdrawalWarnings(plan: Plan, rows: ProjectionRow[], opts: { staleResult?: boolean } = {}): PlanWarning[] {
  return [earlyDrawWarning(plan, rows, opts), rothBasisNote(plan, rows)].filter((w): w is PlanWarning => w !== null);
}
