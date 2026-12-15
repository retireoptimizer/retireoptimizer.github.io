/** @vitest-environment jsdom */
import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { samplePlan } from '../schemas/plan';
import { SavedPlanSchema, type SavedPlan } from '../schemas/savedPlan';
import { planStatus, resultStatus, savedOptimizerKey } from '../engine/strategy/savedPlan';
import { optimizedSaved, sampleSaved } from '../engine/__testutil__/savedPlans';
import { OPT_WINDOW } from '../engine/__testutil__/strategyPlans';
import { pinDate, unpinDate } from '../engine/__regression__/snapshotUtil';
import type { BlendWindow } from '../engine/blendPolicy';
import { PLAN_STORE_VERSION } from './planStoreVersion';
import { usePlanStore } from './usePlanStore';

/** Upgrade freshness for v39 → v40 (bracket-fill conversion cap, docs/conversion-cap/design.md D2).
 *  The schema adds only the optional `strategy.result.capSized`, so a v39 plan loads unchanged with the
 *  same key. A result goes out of date only when the cap changes its projection: the mode owns
 *  conversions and a window in the mode's age range carries no `convAmt`. The captured baselines pin
 *  `convAmt` (or don't use bracket-fill), so they all stay fresh. */
interface Baseline { name: string; key: string; status: string; saved: SavedPlan }
const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '../engine/__fixtures__/exports', f), 'utf8')) as Baseline[];
const baselines = [...read('v38-baselines.json'), ...read('v37-baselines.json')];

const migrateStore = (plan: unknown, from: number) =>
  (usePlanStore.persist.getOptions().migrate!({ plan, scenarios: [] }, from) as { plan: SavedPlan }).plan;

pinDate();
afterAll(unpinDate);

/** samplePlan with bracket-fill conversions the mode owns, optimized to `windows`. */
function bracketFillResult(windows: BlendWindow[]): SavedPlan {
  const flat = samplePlan();
  flat.conversion = { ...flat.conversion, mode: 'bracket-fill', optimize: false, startAge: 65, endAge: 75 };
  return optimizedSaved(sampleSaved(flat), 'max-end-balance', windows);
}
/** The same result as a v39 build saved it: no `capSized`. */
function preCap(saved: SavedPlan): SavedPlan {
  const { capSized: _c, ...result } = saved.strategy.result!;
  void _c;
  return { ...saved, strategy: { ...saved.strategy, result } };
}

const MODE_SIZED: BlendWindow = { ...OPT_WINDOW, convAmt: undefined };

describe('v39 → v40', () => {
  it('is store version 40 or later', () => {
    expect(PLAN_STORE_VERSION).toBeGreaterThanOrEqual(40);
  });

  for (const b of baselines) {
    it(`${b.name}: loads unchanged, same key, still fresh`, () => {
      const after = migrateStore(JSON.parse(JSON.stringify(b.saved)), 39);
      expect(after).toEqual(b.saved);
      expect(SavedPlanSchema.safeParse(after).success).toBe(true);
      expect(savedOptimizerKey(after)).toBe(b.key);
      expect(planStatus(after)).toBe('fresh');
    });
  }

  it('a new result is stamped capSized and is fresh', () => {
    const saved = bracketFillResult([MODE_SIZED]);
    expect(saved.strategy.result!.capSized).toBe(true);
    expect(resultStatus(saved)).toBe('fresh');
  });

  it('a pre-cap result whose conversions the mode sized is out of date, with its key unchanged', () => {
    const fresh = bracketFillResult([MODE_SIZED]);
    const old = preCap(fresh);
    expect(old.strategy.result!.inputKey).toBe(savedOptimizerKey(old));
    expect(resultStatus(old)).toBe('stale');
    expect(planStatus(old)).toBe('stale');
  });

  it('a pre-cap result stays fresh when every window in the mode\'s range pins convAmt', () => {
    expect(resultStatus(preCap(bracketFillResult([OPT_WINDOW])))).toBe('fresh');
  });

  it('a pre-cap result stays fresh when the windows without convAmt are outside the mode\'s ages', () => {
    const windows: BlendWindow[] = [
      { ...MODE_SIZED, fromAge: 59, toAge: 64 },
      { ...OPT_WINDOW, fromAge: 65, toAge: 75 },
      { ...MODE_SIZED, fromAge: 76, toAge: 98 },
    ];
    expect(resultStatus(preCap(bracketFillResult(windows)))).toBe('fresh');
  });

  it('a pre-cap result stays fresh when the optimizer owns conversions', () => {
    expect(resultStatus(preCap(optimizedSaved(sampleSaved(), 'max-end-balance', [MODE_SIZED])))).toBe('fresh');
  });
});
