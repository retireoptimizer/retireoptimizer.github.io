import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from './scenarios';
import { optimizerInput } from '../strategy/optimizerInput';
import { solve, solveParallel } from '../optimizer2/core/solve';
import { maxEnd, maxEndParallel } from '../optimizer2/goals/maxEnd';
import { createImprovePool, type ImprovePool } from './improvePool';
import { loadHighs, setHighsLoader } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';

/** Parallel seeds (P3.4 D3): a worker pool changes wall time only. Seeds only (no HiGHS) except
 *  the second-reference and Max End baseline cases (P5.10), where the LP is node-limited (D11). Opt
 *  tier: bundles the worker. */

let pool: ImprovePool;
beforeAll(async () => { pinDate(); pool = await createImprovePool(3); }, 120_000);
afterAll(async () => { await pool.close(); unpinDate(); });

describe('solveParallel', () => {
  it.each(['B', 'Z58', 'G'])('%s: same result as solve, candidate for candidate', async (id) => {
    const plan = optimizerInput(fullScenarios().find((s) => s.id === id)!.plan());
    const a = solve(plan);
    let ticks = 0;
    const b = await solveParallel(plan, pool.runner, { onProgress: () => { ticks++; } });
    expect(b.candidates).toEqual(a.candidates);
    expect(b.best.windows).toEqual(a.best.windows);
    expect(b.best.score).toBe(a.best.score);
    expect(b.evaluations).toBe(a.evaluations);
    expect(ticks).toBeGreaterThan(0);
  }, 300_000);

  it('T: the second LP reference on the pool gives the in-process result (P5.10)', async () => {
    setHighsLoader(nodeHighsLoader);
    const highs = await loadHighs();
    const plan = optimizerInput(fullScenarios().find((s) => s.id === 'T')!.plan());
    const a = solve(plan, { highs, secondReference: true });
    const b = await solveParallel(plan, pool.runner, { highs, secondReference: true });
    expect(a.lp.second?.adopted).toBe(true);
    expect(b.lp.second).toEqual({ ...a.lp.second, seconds: b.lp.second!.seconds });
    expect(b.candidates).toEqual(a.candidates);
    expect(b.best.windows).toEqual(a.best.windows);
    expect(b.evaluations).toBe(a.evaluations);
  }, 300_000);

  it('workers use the caller\'s clock (the projection reads the current year)', async () => {
    vi.setSystemTime(new Date('2031-06-15T12:00:00Z'));
    try {
      const plan = optimizerInput(fullScenarios().find((s) => s.id === 'B')!.plan());
      const a = solve(plan);
      const b = await solveParallel(plan, pool.runner);
      expect(b.candidates).toEqual(a.candidates);
    } finally { pinDate(); }
  }, 300_000);
});

describe('maxEndParallel', () => {
  // The baseline always runs: a plan whose baseline outputs ship (lifetime conversion > $1,000) and one
  // where they do not.
  it.each([['M-couple-tight-r50-ss62-flat-IL-qcd-L25pct-modeOwned', true], ['L', false]] as const)(
    '%s: the speculative baseline solve gives the in-process result (P5.10 D3)', async (id, measured) => {
      setHighsLoader(nodeHighsLoader);
      const highs = await loadHighs();
      const plan = optimizerInput(fullScenarios().find((s) => s.id === id)!.plan());
      const a = maxEnd(plan, { highs });
      let started = 0;
      const runner = Object.assign(pool.runner.bind(null), {
        passes: pool.runner.passes, solve: (...x: Parameters<NonNullable<typeof pool.runner.solve>>) => { started++; return pool.runner.solve!(...x); },
      });
      const b = await maxEndParallel(plan, runner, { highs });
      expect(started).toBe(1);
      expect(a.baseline != null).toBe(true);
      expect(a.conversionBaselineMetric != null).toBe(measured);
      expect(b.baseline?.solve.candidates).toEqual(a.baseline?.solve.candidates);
      expect(b.baseline?.warm).toBe(a.baseline?.warm);
      expect(b.conversionBaselineMetric).toBe(a.conversionBaselineMetric);
      expect(b.conversionsDisabled).toBe(a.conversionsDisabled);
      expect(b.windows).toEqual(a.windows);
      expect(b.score).toBe(a.score);
      expect(b.certificate).toEqual(a.certificate);
      expect(b.evaluations).toBe(a.evaluations);
    }, 300_000);
});
