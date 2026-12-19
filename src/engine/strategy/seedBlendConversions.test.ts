import { afterAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection } from '../projection';
import { householdPlanThroughAgeA } from '../planInputKey';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { planC_bracketFillConv } from '../__golden/plans';
import { seedBlendConversions, startingBlend } from './seedBlendConversions';
import { optimizedSaved, sampleSaved } from '../__testutil__/savedPlans';

pinDate();
afterAll(unpinDate);

/** A mode-owned result's blend: no convAmt, two windows. */
const blankWindows = (p: Plan): BlendWindow[] => {
  const r = p.personA.retirementAge, end = householdPlanThroughAgeA(p);
  return [
    { fromAge: r, toAge: 69, pctTaxable: 0.5, pctTraditional: 0.5, pctRoth: 0 },
    { fromAge: 70, toAge: end, pctTaxable: 0, pctTraditional: 1, pctRoth: 0 },
  ];
};

/** What the custom blend copy simulates: the blend owns conversions, the mode is off. */
const asCustomBlend = (p: Plan, windows: BlendWindow[]): Plan =>
  ({ ...p, conversion: { ...p.conversion, mode: 'off', optimize: false }, customPolicy: { windows, source: 'manual' } });

const modes: Array<[string, (p: Plan) => Plan]> = [
  ['bracket-fill', (p) => p],
  ['manual schedule', (p) => ({ ...p, conversion: { ...p.conversion, mode: 'manual', manualSchedule: { 66: 40000, 67: 40000, 71: 25000 } } })],
];

describe('seedBlendConversions', () => {
  for (const [name, mk] of modes) {
    it(`${name}: the copied blend keeps the mode's conversions`, () => {
      const base = mk(planC_bracketFillConv());
      const windows = blankWindows(base);
      const modePlan: Plan = { ...base, customPolicy: { windows, source: 'optimizer' } };
      const before = runProjection(modePlan);
      expect(before.lifetimeConversion).toBeGreaterThan(0);

      const seeded = seedBlendConversions(modePlan, windows);
      expect(seeded.every((w) => w.convAmt != null)).toBe(true);
      const after = runProjection(asCustomBlend(base, seeded));
      const unseeded = runProjection(asCustomBlend(base, windows));

      expect(unseeded.lifetimeConversion).toBe(0); // the bug: the plain copy drops them
      for (const r of before.rows) {
        if (r.ageA < base.personA.retirementAge) continue;
        const a = after.rows.find((x) => x.ageA === r.ageA)!;
        expect(Math.abs(a.rothConv - r.rothConv)).toBeLessThan(r.inflationFactor); // whole-$ rounding
      }
      expect(Math.abs(after.endTaxAdjustedReal - before.endTaxAdjustedReal)).toBeLessThan(50);
    });
  }

  it('leaves windows alone when the mode is off or every window has convAmt', () => {
    const p = planC_bracketFillConv();
    const ws = blankWindows(p);
    expect(seedBlendConversions({ ...p, conversion: { ...p.conversion, mode: 'off' } }, ws)).toBe(ws);
    const owned = ws.map((w) => ({ ...w, convAmt: 0 }));
    expect(seedBlendConversions(p, owned)).toBe(owned);
  });

  describe('startingBlend', () => {
    const W: BlendWindow[] = [
      { fromAge: 65, toAge: 70, pctTaxable: 0.2, pctTraditional: 0.8, pctRoth: 0, convAmt: 40000 },
      { fromAge: 71, toAge: 95, pctTaxable: 0, pctTraditional: 0.6, pctRoth: 0.4, convAmt: 0 },
    ];
    const manual = (p: ReturnType<typeof sampleSaved>) => ({ ...p, strategy: { ...p.strategy, active: 'manual' as const } });

    it('on "Set it myself" with a saved result, starts from the result (the bug: one blank window)', () => {
      const saved = manual(optimizedSaved(sampleSaved(), 'max-end-balance', W));
      expect(startingBlend(saved)).toEqual(W);
    });

    it('a hand-built blend wins over the result', () => {
      const o = manual(optimizedSaved(sampleSaved(), 'max-end-balance', W));
      const mine: BlendWindow[] = [{ fromAge: 66, toAge: 90, pctTaxable: 1, pctTraditional: 0, pctRoth: 0 }];
      expect(startingBlend({ ...o, strategy: { ...o.strategy, manual: { ...o.strategy.manual, customWindows: mine } } })).toBe(mine);
    });

    it('with no result, one window from retirement to plan end', () => {
      const w = startingBlend(manual(sampleSaved()));
      expect(w).toHaveLength(1);
      expect(w[0]).toMatchObject({ pctTaxable: 1, pctTraditional: 0, pctRoth: 0 });
    });
  });
});
