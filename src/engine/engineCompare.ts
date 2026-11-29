/** The dev compare panel's arithmetic (redesign-plan §9.1, P6.2): the goal's headline value of each
 *  engine's result, v2 − v1, and both per-year schedules side by side (today's $). Pure, no engine
 *  runs: the panel gets both results from the worker. */
import type { OptimizeResult } from './optimizer';
import type { ProjectionRow } from './projection';
import type { UserGoal } from './recommender';

export interface Headline {
  /** Max End: after-tax end balance; Max Spending: annual spend; Earliest Retire: age. */
  value: number;
  unit: 'usd' | 'age';
  /** The after-tax end balance (every goal's tie-break). */
  endBalance: number;
}

export function headline(goal: UserGoal, r: OptimizeResult): Headline {
  if (goal === 'max-sustainable-spending') return { value: r.recommendedAnnualSpend ?? NaN, unit: 'usd', endBalance: r.metric };
  if (goal === 'min-retirement-age') return { value: r.solvedRetirementAge ?? NaN, unit: 'age', endBalance: r.metric };
  return { value: r.metric, unit: 'usd', endBalance: r.metric };
}

export interface HeadlineDelta {
  /** v2 − v1 of the headline value (years for Earliest Retire). */
  value: number;
  endBalance: number;
  /** v2 better, worse, or equal on the goal (Earliest Retire: earlier is better; ties go to the
   *  end balance; equal within $1). */
  verdict: 'better' | 'worse' | 'equal';
}

export function headlineDelta(goal: UserGoal, v1: OptimizeResult, v2: OptimizeResult): HeadlineDelta {
  const a = headline(goal, v1), b = headline(goal, v2);
  const value = b.value - a.value, endBalance = b.endBalance - a.endBalance;
  const primary = a.unit === 'age' ? -value : value;
  const tol = a.unit === 'age' ? 0 : 1;
  const verdict = primary > tol ? 'better' : primary < -tol ? 'worse'
    : endBalance > 1 ? 'better' : endBalance < -1 ? 'worse' : 'equal';
  return { value, endBalance, verdict };
}

/** One engine's year, today's $ (marginal rates as fractions). */
export interface ScheduleYear {
  pretax: number;
  roth: number;
  taxable: number;
  conversion: number;
  fedMarginal: number;
  stateMarginal: number;
}

export interface CompareYear { /** 1-indexed plan year (same start year for both runs). */ year: number; ageA: number; v1?: ScheduleYear; v2?: ScheduleYear }

function scheduleYear(r: ProjectionRow): ScheduleYear {
  const real = (n: number) => n / r.inflationFactor;
  return {
    pretax: real(r.wdTrd), roth: real(r.wdRth), taxable: real(r.wdTax), conversion: real(r.rothConv),
    fedMarginal: r.marginalRate, stateMarginal: r.stateMarginalRate,
  };
}

/** Both schedules by plan year (a year missing from one projection keeps only the other side). */
export function compareSchedules(v1: OptimizeResult, v2: OptimizeResult): CompareYear[] {
  const byYear = new Map<number, CompareYear>();
  const add = (rows: ProjectionRow[], key: 'v1' | 'v2') => {
    for (const r of rows) {
      const y = byYear.get(r.year) ?? { year: r.year, ageA: r.ageA };
      y[key] = scheduleYear(r);
      byYear.set(r.year, y);
    }
  };
  add(v1.projection.rows, 'v1');
  add(v2.projection.rows, 'v2');
  return [...byYear.values()].sort((a, b) => a.year - b.year);
}
