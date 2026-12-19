import { afterAll, describe, expect, it } from 'vitest';
import type { SavedPlan } from '../../schemas/savedPlan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection } from '../projection';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { planC_bracketFillConv } from '../__golden/plans';
import { optimizedSaved, sampleSaved } from '../__testutil__/savedPlans';
import { enginePlan, optimizerView, resultStatus, savedOptimizerKey } from './savedPlan';
import { startingBlend } from './seedBlendConversions';

pinDate();
afterAll(unpinDate);

/** A mode-owned (bracket-fill) Max End result, then the user on "Set it myself". */
const W: BlendWindow[] = [
  { fromAge: 65, toAge: 69, pctTaxable: 0.5, pctTraditional: 0.5, pctRoth: 0 },
  { fromAge: 70, toAge: 95, pctTaxable: 0, pctTraditional: 1, pctRoth: 0 },
];
function setup(): SavedPlan {
  const base = sampleSaved(planC_bracketFillConv());
  const o = optimizedSaved(base, 'max-end-balance', W);
  return { ...o, strategy: { ...o.strategy, active: 'manual' } };
}
/** What CustomBlendPanel's first edit does: editManual({ customWindows }) + active 'manual'. */
const commitBlend = (s: SavedPlan, ws: BlendWindow[]): SavedPlan =>
  ({ ...s, strategy: { ...s.strategy, active: 'manual', manual: { ...s.strategy.manual, customWindows: ws } } });
const asOptimizer = (s: SavedPlan): SavedPlan => ({ ...s, strategy: { ...s.strategy, active: 'optimizer' } });

describe('Custom Blend copy: interactions', () => {
  it('fixture is a mode-owned result that converts', () => {
    const s = setup();
    expect(s.strategy.optimizer.optimizerDecidesConversions).toBe(false);
    expect(runProjection(enginePlan(asOptimizer(s))).lifetimeConversion).toBeGreaterThan(0);
  });

  it('the optimizer never sees the manual blend: same input, key and freshness', () => {
    const s = setup();
    const after = commitBlend(s, startingBlend(s));
    expect(optimizerView(after)).toEqual(optimizerView(s));
    expect(savedOptimizerKey(after)).toBe(savedOptimizerKey(s));
    expect(resultStatus(after)).toBe(resultStatus(s));
    expect(enginePlan(asOptimizer(after))).toEqual(enginePlan(asOptimizer(s)));
  });

  it("the manual slot's own conversion settings are kept, and come back on Clear & Use Preset", () => {
    const s0 = setup();
    const s = { ...s0, strategy: { ...s0.strategy, manual: { ...s0.strategy.manual, conversion: { ...s0.strategy.manual.conversion, mode: 'manual' as const, manualSchedule: { 66: 12345 } } } } };
    const after = commitBlend(s, startingBlend(s));
    expect(after.strategy.manual.conversion).toEqual(s.strategy.manual.conversion);
    expect(enginePlan(after).conversion.mode).toBe('off'); // the blend owns conversions while it exists
    const cleared = { ...after, strategy: { ...after.strategy, manual: { ...after.strategy.manual, customWindows: undefined } } };
    expect(enginePlan(cleared).conversion).toMatchObject({ mode: 'manual', manualSchedule: { 66: 12345 } });
  });

  it('the copy reproduces the optimizer projection when both slots pay tax the same way', () => {
    const s = setup();
    const after = commitBlend(s, startingBlend(s));
    const opt = runProjection(enginePlan(asOptimizer(s)));
    const man = runProjection(enginePlan(after));
    expect(s.strategy.manual.payTaxFromBrokerage).toBe(s.strategy.optimizer.payTaxFromBrokerage);
    expect(Math.abs(man.lifetimeConversion - opt.lifetimeConversion)).toBeLessThan(200);
    expect(Math.abs(man.endTaxAdjustedReal - opt.endTaxAdjustedReal)).toBeLessThan(50);
  });

  it("slots that pay tax differently: the copy keeps the conversions, the manual slot's setting decides the rest", () => {
    const s0 = setup();
    const s = { ...s0, strategy: { ...s0.strategy, manual: { ...s0.strategy.manual, payTaxFromBrokerage: !s0.strategy.optimizer.payTaxFromBrokerage } } };
    const after = commitBlend(s, startingBlend(s));
    const opt = runProjection(enginePlan(asOptimizer(s)));
    const man = runProjection(enginePlan(after));
    expect(Math.abs(man.lifetimeConversion - opt.lifetimeConversion)).toBeLessThan(200);
    expect(Math.abs(man.endTaxAdjustedReal - opt.endTaxAdjustedReal)).toBeGreaterThan(1000); // ~$24k on this plan
  });
});
