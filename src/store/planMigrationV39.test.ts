/** @vitest-environment jsdom */
import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SavedPlanSchema, type SavedPlan } from '../schemas/savedPlan';
import { runProjection } from '../engine/projection';
import { enginePlan, planStatus, savedOptimizerKey } from '../engine/strategy/savedPlan';
import { importPlanFromJSON } from '../storage/exportImport';
import { pinDate, unpinDate } from '../engine/__regression__/snapshotUtil';
import { expectedNumbers } from '../engine/__testutil__/engineChanges';
import { PLAN_STORE_VERSION } from './planStoreVersion';
import { usePlanStore } from './usePlanStore';

/** Upgrade freshness for v38 → v39 (pre-59½ rule, fixed-amount expense rows). The v39 schema adds only
 *  optional fields (portfolio rothBasis, expense fixedAmount, optimizer allowEarlyWithdrawals), so a plan
 *  saved by v38 must load unchanged: same optimizer key, result still fresh, same projection.
 *  References: v38-baselines.json (captured on the v38 code, 9f4c518) and v37-baselines.json, which the
 *  v38 code loads unchanged (planMigrationV38.test.ts), so both are v38-shaped. */
interface Baseline { name: string; key: string; resultKey: string; status: string; endTotalReal: number; lifetimeFedTax: number; saved: SavedPlan }
const read = (f: string) => JSON.parse(readFileSync(join(__dirname, '../engine/__fixtures__/exports', f), 'utf8')) as Baseline[];
const baselines = [...read('v38-baselines.json'), ...read('v37-baselines.json')];

const migrateStore = (plan: unknown, from: number) =>
  (usePlanStore.persist.getOptions().migrate!({ plan, scenarios: [] }, from) as { plan: SavedPlan }).plan;

pinDate(); // at load, so fixtures built while collecting describe blocks see the pinned year too
afterAll(unpinDate);

describe('v38 → v39 on captured plans', () => {
  it('is store version 39', () => {
    expect(PLAN_STORE_VERSION).toBeGreaterThanOrEqual(39);
  });

  it('has fresh baselines', () => {
    expect(baselines.length).toBe(25);
    expect(baselines.every((b) => b.status === 'fresh' && b.key === b.resultKey)).toBe(true);
  });

  for (const b of baselines) {
    it(`${b.name}: store migration and export/import keep the plan, key, status and numbers`, () => {
      const after = migrateStore(JSON.parse(JSON.stringify(b.saved)), 38);
      expect(after).toEqual(b.saved);
      expect(SavedPlanSchema.safeParse(after).success).toBe(true);
      expect(savedOptimizerKey(after)).toBe(b.key);
      expect(planStatus(after)).toBe('fresh');
      const want = expectedNumbers(b.name, b, () => runProjection(enginePlan(b.saved)));
      const proj = runProjection(enginePlan(after));
      expect(proj.endTotalReal).toBe(want.endTotalReal);
      expect(proj.lifetimeFedTax).toBe(want.lifetimeFedTax);
      const r = importPlanFromJSON(JSON.stringify({ app: 'retirement-optimizer', version: 1, exportedAt: '2026-11-30T00:00:00Z', planVersion: 38, plan: b.saved }));
      expect(r.ok).toBe(true);
      expect(savedOptimizerKey(r.plan!)).toBe(b.key);
      expect(planStatus(r.plan!)).toBe('fresh');
    });
  }

  it('no plan gains a v39 key on the way in', () => {
    for (const b of baselines) {
      const after = migrateStore(JSON.parse(JSON.stringify(b.saved)), 38);
      expect('allowEarlyWithdrawals' in after.strategy.optimizer).toBe(false);
      expect(after.expenseStreams.some((e) => 'fixedAmount' in e)).toBe(false);
      expect('rothBasis' in after.portfolio.personA || (after.portfolio.personB != null && 'rothBasis' in after.portfolio.personB)).toBe(false);
    }
  });
});
