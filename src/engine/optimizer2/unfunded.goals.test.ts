/** Unfunded plans: when every policy runs out, the search must still minimize the shortfall
 *  (`candidateScore`). Before, every unfunded candidate scored 0, so no move was ever adopted and
 *  the first seed shipped as is: an exported plan drew its first retired year from basis-only
 *  taxable money and left the standard deduction unused. */
import { afterAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../schemas/plan';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { zeroReturnSingle } from '../__golden/zeroReturnSingle';
import { optimizeCached } from '../__testutil__/optimizeCached';
import { runProjection } from '../projection';

pinDate();
afterAll(unpinDate);

/** The zero-return export retiring at 60 with no Social Security: it runs out under any policy. */
function unfunded(): Plan {
  return { ...zeroReturnSingle(60), incomeStreams: [] };
}

describe('unfunded plan (every policy runs out)', () => {
  const plan = unfunded();
  // What shipped before: taxable first through the first retired years, then all pre-tax.
  const seedOnly = runProjection(plan, {
    policy: { source: 'optimizer', windows: [
      { fromAge: 60, toAge: 61, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 0 },
      { fromAge: 62, toAge: 90, pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 0 },
    ] },
  });

  it.each(['min-retirement-age', 'max-end-balance'] as const)('%s lowers the shortfall below the unimproved seed', (goal) => {
    const r = optimizeCached(plan, goal);
    const proj = runProjection(plan, { policy: r.policy });
    expect(seedOnly.ranOut).toBe(true);
    expect(proj.ranOut).toBe(true);
    expect(proj.lifetimeShortfallReal).toBeLessThan(seedOnly.lifetimeShortfallReal - 1000);
    // The first retired year uses the standard deduction instead of only basis-only taxable money.
    const first = proj.rows.find((y) => y.ageA === 60)!;
    expect(first.ordIncome).toBeGreaterThanOrEqual(first.stdDeduction - 1);
  }, 180_000);
});
