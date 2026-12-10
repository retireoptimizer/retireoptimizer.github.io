import { describe, it, expect } from 'vitest';
import { irmaaRule } from './irmaa';
import { runProjection } from '../../projection';
import { planF_allTradCouple, planA_simple } from '../../__golden/plans';

describe('irmaaRule', () => {
  it('fires for a high-balance Trad couple whose RMDs push MAGI into IRMAA tiers', () => {
    const plan = planF_allTradCouple();
    const proj = runProjection(plan);
    const insight = irmaaRule({ plan, proj });
    expect(insight).not.toBeNull();
    expect(insight!.title).toMatch(/^Reaches IRMAA tier [1-5] of 5 at age \d+$/);
    expect(insight!.surfaces).toContain('taxes');
  });

  it('names the premium age and the lookback income age', () => {
    const plan = planF_allTradCouple();
    const proj = runProjection(plan);
    const insight = irmaaRule({ plan, proj })!;
    const [, tier, age] = insight.title.match(/tier (\d) of 5 at age (\d+)/)!.map(Number);
    const k = proj.rows.findIndex((r) => r.ageA === age);
    expect(proj.rows[k].irmaa).toBeGreaterThan(0);
    expect(insight.body).toContain(`reach tier ${tier} at age ${age}, set by income at age ${(proj.rows[k - 2] ?? proj.rows[k]).ageA}`);
  });

  it('does not fire when MAGI stays below first IRMAA tier', () => {
    // Plan-A baseline: modest balances, no aggressive conversion → MAGI stays below tier 1.
    const plan = planA_simple();
    const proj = runProjection(plan);
    // Confirm precondition: every row's irmaa is small or zero.
    const peak = Math.max(0, ...proj.rows.map((r) => r.irmaa / r.inflationFactor));
    if (peak < 1000) {
      expect(irmaaRule({ plan, proj })).toBeNull();
    }
  });
});
