/** @vitest-environment jsdom */
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SavedPlanSchema, type SavedPlan } from '../schemas/savedPlan';
import {
  LEGACY_RESULT_YEAR, balancesYear, defaultSavedPlan, enginePlan, optimizerView, planStatus, resultStatus, savedOptimizerKey,
  stampBalances, staleReason,
} from '../engine/strategy/savedPlan';
import { optimizedSaved, sampleSaved } from '../engine/__testutil__/savedPlans';
import { pinDate, unpinDate } from '../engine/__regression__/snapshotUtil';
import { PLAN_STORE_VERSION } from './planStoreVersion';
import { usePlanStore } from './usePlanStore';

/** Upgrade freshness for v40 → v41 (2027 law-year rollover, D5/D6). The schema adds only the optional
 *  `strategy.result.asOfYear` ('output') and `balancesAsOfYear` ('display'), both outside the key, so a
 *  v40 plan loads unchanged with the same key. Absent reads as 2026: fresh in a 2026 session, stale with
 *  reason 'year' in a 2027 one. */
interface Baseline { name: string; key: string; status: string; saved: SavedPlan }
const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '../engine/__fixtures__/exports', f), 'utf8')) as Baseline[];
const baselines = [...read('v38-baselines.json'), ...read('v37-baselines.json')];

const migrateStore = (plan: unknown, from: number) =>
  (usePlanStore.persist.getOptions().migrate!({ plan, scenarios: [] }, from) as { plan: SavedPlan }).plan;

const at = (iso: string) => vi.setSystemTime(new Date(iso));

pinDate();
afterEach(pinDate);
afterAll(unpinDate);

describe('v40 → v41', () => {
  it('is store version 41 or later', () => {
    expect(PLAN_STORE_VERSION).toBeGreaterThanOrEqual(41);
  });

  for (const b of baselines) {
    it(`${b.name}: loads unchanged, same key, still fresh in 2026`, () => {
      const after = migrateStore(JSON.parse(JSON.stringify(b.saved)), 40);
      expect(after).toEqual(b.saved);
      expect(SavedPlanSchema.safeParse(after).success).toBe(true);
      expect(savedOptimizerKey(after)).toBe(b.key);
      expect(planStatus(after)).toBe('fresh');
      expect(staleReason(after)).toBeUndefined();
    });
  }

  it('a 2026 result goes stale in 2027 with reason "year", key unchanged', () => {
    const b = baselines.find((x) => x.saved.strategy.result)!;
    at('2027-06-15T12:00:00Z');
    expect(savedOptimizerKey(b.saved)).toBe(b.key);
    expect(resultStatus(b.saved)).toBe('stale');
    expect(staleReason(b.saved)).toBe('year');
  });

  it('a new result is stamped with the session year and is fresh in that year only', () => {
    at('2027-06-15T12:00:00Z');
    const saved = optimizedSaved();
    expect(saved.strategy.result!.asOfYear).toBe(2027);
    expect(resultStatus(saved)).toBe('fresh');
    at('2028-01-02T12:00:00Z');
    expect(staleReason(saved)).toBe('year');
  });

  it('the year reason wins over inputs and goal; otherwise inputs/goal are reported', () => {
    const saved = optimizedSaved();
    const inputs = { ...saved, strategy: { ...saved.strategy, result: { ...saved.strategy.result!, inputKey: 'old' } } };
    const goal = { ...saved, strategy: { ...saved.strategy, optimizer: { ...saved.strategy.optimizer, goal: 'max-sustainable-spending' as const } } };
    const both = { ...inputs, strategy: { ...inputs.strategy, optimizer: goal.strategy.optimizer } };
    expect(staleReason(inputs)).toBe('inputs');
    expect(staleReason(goal)).toBe('goal');
    expect(staleReason(both)).toBe('inputs-goal');
    at('2027-06-15T12:00:00Z');
    expect(staleReason(both)).toBe('year');
  });

  it('balancesAsOfYear never reaches the engine plan or the key', () => {
    const saved = optimizedSaved();
    const marked = { ...saved, balancesAsOfYear: 2031 };
    expect(savedOptimizerKey(marked)).toBe(savedOptimizerKey(saved));
    expect('balancesAsOfYear' in optimizerView(marked)).toBe(false);
    expect('balancesAsOfYear' in enginePlan(marked)).toBe(false);
    expect(resultStatus(marked)).toBe('fresh');
  });

  it('stampBalances writes the session year, and the legacy year as absent', () => {
    const saved = sampleSaved();
    expect(balancesYear(saved)).toBe(LEGACY_RESULT_YEAR);
    expect(stampBalances({ ...saved, balancesAsOfYear: 2030 })).toEqual(saved);
    at('2027-03-01T12:00:00Z');
    const stamped = stampBalances(saved);
    expect(stamped.balancesAsOfYear).toBe(2027);
    expect(savedOptimizerKey(stamped)).toBe(savedOptimizerKey(saved));
  });

  it('a new or reset plan has current balances: absent in 2026, the session year after', () => {
    expect('balancesAsOfYear' in defaultSavedPlan()).toBe(false);
    at('2027-01-01T12:00:00Z');
    expect(defaultSavedPlan().balancesAsOfYear).toBe(2027);
    expect(savedOptimizerKey(defaultSavedPlan())).toBe(savedOptimizerKey(stampBalances(defaultSavedPlan())));
    usePlanStore.setState({ plan: sampleSaved() });
    usePlanStore.getState().resetPlan();
    expect(balancesYear(usePlanStore.getState().plan)).toBe(2027);
  });

  it('a balance edit stamps the plan; a contribution edit does not; re-optimizing keeps the stamp', () => {
    at('2027-03-01T12:00:00Z');
    usePlanStore.setState({ plan: sampleSaved() });
    usePlanStore.getState().setPersonAPortfolio({ annualContribution: 1234 });
    expect(usePlanStore.getState().plan.balancesAsOfYear).toBeUndefined();
    usePlanStore.getState().setPersonAPortfolio({ roth: 50_000 });
    expect(usePlanStore.getState().plan.balancesAsOfYear).toBe(2027);
    expect(optimizedSaved(usePlanStore.getState().plan).balancesAsOfYear).toBe(2027);
    usePlanStore.setState({ plan: sampleSaved() });
    usePlanStore.getState().markBalancesCurrent();
    expect(usePlanStore.getState().plan.balancesAsOfYear).toBe(2027);
  });
});
