/** MC-aware ("Optimize for robustness") before/after study. Max End only: v1 applies the MC
 *  objective only there (optimizer.ts `opts.mcAware && opts.useNelderMead` in the max-end branch).
 *  Three arms per run, as the Monte Carlo page would see them:
 *    v2  — the app's default optimizer result (the page's "before")
 *    v1  — v1 deterministic (separates v1-vs-v2 from the MC effect)
 *    v1mc — v1 mcAware, balanced posture, mcSeed 42 (the page's "after")
 *  Each arm is scored with 5,000 historical trials at 60% equity on seed 42 (the page's own
 *  evaluation, which shares the search's seed) and on seed 7 (out of sample).
 *    MC_OUT=<dir> MC_SHARD=<k> MC_SHARDS=<n> HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/mcAware   (per shard)
 *    MC_OUT=<dir> HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/mcAware                              (merge)
 *  Research output, no assertions. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { afterAll, describe, it } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios, type Scenario } from '../__scorecard__/scenarios';
import { optimizeWith, prepareEngine } from '../optimizeEngine';
import { setHighsLoader } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';
import { applyResultToPlan } from '../applyOptimizerResult';
import { runMonteCarlo } from '../monteCarlo';
import { runProjection } from '../projection';
import { importPlanFromJSON } from '../../storage/exportImport';
import { optimizerView } from '../strategy/savedPlan';
import type { Plan } from '../../schemas/plan';

pinDate();
afterAll(unpinDate);

const OUT = process.env.MC_OUT;
const SHARD = process.env.MC_SHARD;
const SHARDS = Number(process.env.MC_SHARDS ?? 6);
const EXTRA = process.env.MC_EXTRA_PLAN; // an exported plan file, added as scenario "U-extra"
const RUN_OPTS = { useNelderMead: true, thorough: true };
const MC_BASE = { trials: 5000, model: 'historical' as const, equityPct: 0.6 };

interface ArmScore { endDet: number; success42: number; success7: number; p10_7: number; median7: number; seconds: number }
interface Row { id: string; v2: ArmScore; v1: ArmScore; v1mc: ArmScore }

function scenarios(): Scenario[] {
  const all = fullScenarios().filter((s) => s.goals.includes('max-end-balance'));
  if (EXTRA) {
    const saved = importPlanFromJSON(readFileSync(EXTRA, 'utf8')).plan!;
    all.push({ id: 'U-extra', plan: () => ({ ...optimizerView(saved), customPolicy: undefined }), goals: ['max-end-balance'], tags: ['user'] });
  }
  return all;
}

function score(plan: Plan, run: () => ReturnType<typeof optimizeWith>): { arm: ArmScore; applied: Plan } {
  const t0 = performance.now();
  const r = run();
  const seconds = (performance.now() - t0) / 1000;
  const applied = applyResultToPlan(plan, r);
  const m42 = runMonteCarlo(applied, { ...MC_BASE, seed: 42 });
  const m7 = runMonteCarlo(applied, { ...MC_BASE, seed: 7 });
  return {
    applied,
    arm: {
      endDet: runProjection(applied).endTotalReal, success42: m42.successRate, success7: m7.successRate,
      p10_7: m7.p10EndBalance, median7: m7.medianEndBalance, seconds,
    },
  };
}

if (SHARD !== undefined) {
  describe(`mcAware study shard ${SHARD}/${SHARDS}`, () => {
    it('runs', async () => {
      setHighsLoader(nodeHighsLoader);
      await prepareEngine({ engine: 'v2' });
      const rows: Row[] = [];
      const file = `${OUT}/mc-${SHARD}.json`;
      scenarios().forEach((s, i) => {
        if (i % SHARDS !== Number(SHARD)) return;
        const plan = s.plan();
        const v2 = score(plan, () => optimizeWith(plan, 'max-end-balance', { ...RUN_OPTS, engine: 'v2' }));
        // The page passes the saved plan, whose seed is the v2 result (same goal, so v1 ignores it).
        const v1 = score(plan, () => optimizeWith(v2.applied, 'max-end-balance', { ...RUN_OPTS, engine: 'v1' }));
        const v1mc = score(plan, () => optimizeWith(v2.applied, 'max-end-balance',
          { ...RUN_OPTS, engine: 'v1', mcAware: true, equityPct: 0.6, mcPosture: 'balanced', mcSeed: 42 }));
        rows.push({ id: s.id, v2: v2.arm, v1: v1.arm, v1mc: v1mc.arm });
        writeFileSync(file, JSON.stringify(rows, null, 1));
        console.log(`[mc ${SHARD}] ${s.id} v2 ${(v2.arm.success7 * 100).toFixed(1)}% v1 ${(v1.arm.success7 * 100).toFixed(1)}% v1mc ${(v1mc.arm.success7 * 100).toFixed(1)}%`);
      });
    }, 6 * 3600_000);
  });
} else {
  describe('mcAware study merge', () => {
    it('merges', () => {
      const rows: Row[] = [];
      for (let k = 0; k < SHARDS; k++) {
        const f = `${OUT}/mc-${k}.json`;
        if (existsSync(f)) rows.push(...(JSON.parse(readFileSync(f, 'utf8')) as Row[]));
      }
      rows.sort((a, b) => a.id.localeCompare(b.id));
      writeFileSync(`${OUT}/mc-all.json`, JSON.stringify(rows, null, 1));
      console.log(`merged ${rows.length} rows → ${OUT}/mc-all.json`);
    });
  });
}
