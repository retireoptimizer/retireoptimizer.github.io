import type { ProjectionResult } from '../../projection';

/** A candidate's score: the end tax-adjusted value when funded, else minus the lifetime shortfall.
 *  Every unfunded plan ends at 0, so without the shortfall all of them tie and the search cannot
 *  move. `ranOut` still ranks first: funded beats unfunded whatever the scores.
 *  `endValueOnly` keeps the end value for unfunded plans too (Max Spending: its probes at unfunded
 *  levels only need a funded policy, and chasing the shortfall there cost it spending). */
export const candidateScore = (p: ProjectionResult, endValueOnly = false): number =>
  p.ranOut && !endValueOnly ? -p.lifetimeShortfallReal : p.endTaxAdjustedReal;
