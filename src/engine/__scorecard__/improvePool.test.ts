import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from './scenarios';
import { optimizerInput } from '../strategy/optimizerInput';
import { solve, solveParallel } from '../optimizer2/core/solve';
import { createImprovePool, type ImprovePool } from './improvePool';

/** Parallel seeds (P3.4 D3): a worker pool changes wall time only. Seeds only (no HiGHS), so the
 *  comparison is not blurred by the LP's wall-clock limit. Opt tier: bundles the worker. */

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
