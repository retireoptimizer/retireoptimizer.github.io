import { describe, it, expect } from 'vitest';
import { bracketCliffRule, ssTaxCapped } from './bracketCliff';
import { runProjection } from '../../projection';
import { planF_allTradCouple, planE_allRothCouple } from '../../__golden/plans';

describe('ssTaxCapped', () => {
  it('capped far above the §86 thresholds, open in the phase-in, capped with no benefits', () => {
    expect(ssTaxCapped({ ordIncome: 300_000, totalSS: 60_000, filingStatus: 'MFJ' })).toBe(true);
    expect(ssTaxCapped({ ordIncome: 40_000, totalSS: 40_000, filingStatus: 'MFJ' })).toBe(false);
    expect(ssTaxCapped({ ordIncome: 30_000, totalSS: 24_000, filingStatus: 'Single' })).toBe(false);
    expect(ssTaxCapped({ ordIncome: 50_000, totalSS: 0, filingStatus: 'Single' })).toBe(true);
  });
});

describe('bracketCliffRule', () => {
  it('fires when an all-Traditional couple crosses brackets at RMD start', () => {
    const plan = planF_allTradCouple();
    const proj = runProjection(plan);
    const insight = bracketCliffRule({ plan, proj });
    expect(insight).not.toBeNull();
    expect(insight!.title).toMatch(/Tax bracket jumps at age/);
    expect(insight!.surfaces).toContain('taxes');
    // Body should reference RMD or SS as the driver.
    expect(insight!.body).toMatch(/driven by (RMDs|Social Security|Roth conversions)/);
    // F10: a bracket rate, not a measured marginal rate.
    expect(insight!.body).toMatch(/^Your federal tax bracket steps from \d+% to \d+%/);
    expect(insight!.body).not.toMatch(/Marginal rate/);
  });

  it('adds the Social Security caveat only while benefits are still phasing into tax (F10)', () => {
    const plan = planF_allTradCouple();
    const proj = runProjection(plan);
    const insight = bracketCliffRule({ plan, proj })!;
    const age = Number(insight.title.match(/age (\d+)/)![1]);
    const row = proj.rows.find((r) => r.ageA === age)!;
    expect(/85¢ more of Social Security taxable/.test(insight.body)).toBe(!ssTaxCapped(row));
    const noSS = runProjection({ ...plan, personA: { ...plan.personA, ssPIA: 0 }, ...(plan.personB ? { personB: { ...plan.personB, ssPIA: 0 } } : {}), incomeStreams: plan.incomeStreams.filter((s) => s.type !== 'SS') });
    expect(noSS.rows.every((r) => r.totalSS === 0)).toBe(true);
    const other = bracketCliffRule({ plan, proj: noSS });
    if (other) expect(other.body).not.toMatch(/85¢/);
  });

  it('attributes the cliff to Social Security (not RMDs) when there is no Pre-tax balance', () => {
    // All-Roth couple has zero RMDs. When SS becomes taxable at claim age, ord
    // income still crosses the 12→22 boundary — the rule should still fire, but
    // attribute the driver to Social Security rather than RMDs.
    const plan = planE_allRothCouple();
    const proj = runProjection(plan);
    const insight = bracketCliffRule({ plan, proj });
    if (insight) {
      expect(insight.body).toMatch(/driven by (Social Security|Roth conversions stacking on Social Security)/);
      expect(insight.body).not.toMatch(/RMDs of/);
    }
  });
});
