import { afterAll, describe, expect, it } from 'vitest';
import type { Plan } from '../schemas/plan';
import { pinDate, unpinDate } from './__regression__/snapshotUtil';
import { fullScenarios } from './__scorecard__/scenarios';
import { sampleSaved } from './__testutil__/savedPlans';
import { optimizeStrategy } from './optimizer';
import { DEFAULT_ENGINE, optimizeWith, optimizeWithParallel, prepareEngine, resolveEngine, type EngineResult } from './optimizeEngine';
import { createImprovePool } from './__scorecard__/improvePool';
import { setHighsLoader } from './optimizer2/propose/lp/solve';
import { nodeHighsLoader } from './optimizer2/propose/lp/highsNode';
import { runProjection } from './projection';
import { REC_GOALS, type UserGoal } from './recommender';
import { applyResult, enginePlan, optimizerView, resultStatus } from './strategy/savedPlan';

/** P4.5 engine switch, opt tier: v1 is `optimizeStrategy` unchanged; v2 meets the same contract
 *  on the app's path (optimizerView → optimize → applyResult); on an improve pool it gives the
 *  in-process result (P6.1a, the engine worker's path). */

pinDate();
afterAll(unpinDate);

const live = (id: string): Plan => fullScenarios().find((s) => s.id === id)!.plan();
const GOALS: UserGoal[] = ['max-end-balance', 'max-sustainable-spending', 'min-retirement-age'];

describe('engine resolution', () => {
  it('v2 by default (RC1); an mcAware call runs on v1 (no MC refine in v2)', () => {
    expect(DEFAULT_ENGINE).toBe('v2');
    expect(resolveEngine()).toBe('v2');
    expect(resolveEngine({ engine: 'v1' })).toBe('v1');
    expect(resolveEngine({ mcAware: true })).toBe('v1');
    expect(resolveEngine({ engine: 'v2' })).toBe('v2');
    expect(resolveEngine({ engine: 'v2', mcAware: true })).toBe('v1');
  });

  it('v1 and mcAware v2 need no HiGHS; v2 before prepareEngine throws', async () => {
    // No loader is registered yet in this file: a load attempt would reject.
    await expect(prepareEngine({ engine: 'v1' })).resolves.toBeUndefined();
    await expect(prepareEngine({ mcAware: true })).resolves.toBeUndefined();
    await expect(prepareEngine({ engine: 'v2', mcAware: true })).resolves.toBeUndefined();
    expect(() => optimizeWith(live('Z58'), 'max-end-balance', { engine: 'v2' })).toThrow(/prepareEngine/);
  });
});

describe('v1 through the switch = optimizeStrategy', { timeout: 600_000 }, () => {
  for (const goal of GOALS) {
    it(goal, () => {
      const { engine, certificate, ...r } = optimizeWith(live('Z58'), goal, { engine: 'v1' });
      expect(engine).toBe('v1');
      expect(certificate).toBeUndefined();
      expect(r).toEqual(optimizeStrategy(live('Z58'), goal));
    });
  }
});

const inProcess = new Map<UserGoal, EngineResult>();

describe('v2 through the switch: OptimizeResult contract on the app path', { timeout: 900_000 }, () => {
  it('prepareEngine loads HiGHS', async () => {
    setHighsLoader(nodeHighsLoader);
    await prepareEngine({ engine: 'v2' });
  });

  for (const goal of GOALS) {
    it(goal, () => {
      const saved = sampleSaved(live('Z58'));
      const r = optimizeWith(optimizerView(saved), goal, { engine: 'v2' });
      inProcess.set(goal, r);
      expect(r.engine).toBe('v2');
      expect(r.goal).toBe(goal);
      expect(r.certificate).toBeDefined();
      expect(r.perYearPolicy.windows.length).toBeGreaterThanOrEqual(r.policy.windows.length);
      if (goal === 'max-sustainable-spending') expect(r.recommendedAnnualSpend).toBeGreaterThan(0);
      if (goal === 'min-retirement-age') expect(Number.isInteger(r.solvedRetirementAge)).toBe(true);
      if (goal !== 'max-end-balance') expect(r.headline).not.toBe('');
      const next = applyResult(saved, r);
      expect(resultStatus(next)).toBe('fresh');
      expect(REC_GOALS['max-end'].score(runProjection(enginePlan(next)))).toBeCloseTo(r.metric, 6);
    });
  }
});

describe('optimizeWithParallel: v2 on an improve pool = in process (P6.1a)', { timeout: 900_000 }, () => {
  for (const goal of GOALS) {
    it(goal, async () => {
      const pool = await createImprovePool(3);
      try {
        const r = await optimizeWithParallel(optimizerView(sampleSaved(live('Z58'))), goal, { engine: 'v2' }, pool.runner);
        expect(r).toEqual(inProcess.get(goal));
      } finally { await pool.close(); }
    });
  }

  it('v1 ignores the runner', async () => {
    const runner = Object.assign(() => { throw new Error('runner called'); }, {});
    const r = await optimizeWithParallel(live('Z58'), 'max-end-balance', { engine: 'v1' }, runner);
    expect(r.engine).toBe('v1');
  });
});
