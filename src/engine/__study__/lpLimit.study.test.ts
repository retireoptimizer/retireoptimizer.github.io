/** D11 spike: deterministic HiGHS limits for the LP stage. Two modes (Max End, full set):
 *    LPLIMIT_OUT=<dir> LPLIMIT_MODE=refs HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/lpLimit
 *      seeds stage on a 4-worker pool → refs.json (LP reference = best improved seed; best seed score).
 *    LPLIMIT_OUT=<dir> LPLIMIT_MODE=run LPLIMIT_TAG=<tag> LPLIMIT_CFG='<ProposeOptions json>' HEAVY=1 pnpm exec vitest run ...
 *      LP stage only (passes → improve the LP's best, as core/solve.ts does) → run-<tag>.json with every HiGHS solve.
 *  Research output, no assertions. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { afterAll, beforeAll, describe, it, vi } from 'vitest';
import type { BlendWindow } from '../blendPolicy';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import { optimizerInput } from '../strategy/optimizerInput';
import { better, SOLVE_DEFAULTS, solveParallel, type SolveCandidate } from '../optimizer2/core/solve';
import { expandPerYear } from '../optimizer2/core/years';
import { improve } from '../optimizer2/moves/improve';
import { linearizationPasses } from '../optimizer2/propose/lp/passes';
import { loadHighs, setHighsLoader, type Highs } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';
import { createImprovePool, type ImprovePool } from '../__scorecard__/improvePool';

const solves: Array<{ status: string; seconds: number; nodes: number; gap: number | null; ints: number }> = [];
vi.mock('../optimizer2/propose/lp/solve', async (orig) => {
  const m = await orig<typeof import('../optimizer2/propose/lp/solve')>();
  return { ...m, solveLp: (...a: Parameters<typeof m.solveLp>) => {
    const r = m.solveLp(...a);
    solves.push({ status: r.status, seconds: r.seconds, nodes: r.nodes, gap: r.mipGap, ints: r.numIntegers });
    return r;
  } };
});

interface Ref { id: string; ref: BlendWindow[]; refRanOut: boolean; seedBest: number; seedBestRanOut: boolean }
const out = process.env.LPLIMIT_OUT, mode = process.env.LPLIMIT_MODE;
const hash = (x: unknown) => createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 16);

if (!out || !mode) describe.skip('lp limit (set LPLIMIT_OUT, LPLIMIT_MODE)', () => { it('skipped', () => {}); });
else if (mode === 'refs') {
  pinDate();
  let pool: ImprovePool;
  beforeAll(async () => { pool = await createImprovePool(4); }, 120_000);
  afterAll(async () => { await pool.close(); unpinDate(); });
  const res: Ref[] = [];
  it.each(fullScenarios().map((s) => [s.id, s] as const))('%s', async (id, sc) => {
    const plan = optimizerInput(sc.plan());
    const improved: SolveCandidate[] = [];
    const s = await solveParallel(plan, pool.runner, {
      onImprove: (source, r) => improved.push({ source, windows: r.windows, proj: r.proj, score: r.score, ranOut: r.ranOut, valid: true }),
    });
    const ref = improved.reduce((b, c) => (better(c, b) ? c : b));
    res.push({ id, ref: ref.windows, refRanOut: ref.ranOut, seedBest: s.best.score, seedBestRanOut: s.best.ranOut });
    writeFileSync(`${out}/refs.json`, JSON.stringify(res));
  }, 600_000);
} else {
  pinDate();
  afterAll(unpinDate);
  let highs: Highs;
  beforeAll(async () => { setHighsLoader(nodeHighsLoader); highs = await loadHighs(); });
  const tag = process.env.LPLIMIT_TAG ?? 'x';
  const cfg = JSON.parse(process.env.LPLIMIT_CFG ?? '{}') as Record<string, number>;
  const refs = existsSync(`${out}/refs.json`) ? (JSON.parse(readFileSync(`${out}/refs.json`, 'utf8')) as Ref[]) : [];
  const res: unknown[] = [];
  it.each(refs.map((r) => [r.id, r] as const))('%s', (id, r) => {
    const plan = optimizerInput(fullScenarios().find((s) => s.id === id)!.plan());
    solves.length = 0;
    const t = performance.now();
    let final = { score: r.seedBest, ranOut: r.seedBestRanOut, windows: null as BlendWindow[] | null, source: 'seed' };
    let lp: Record<string, unknown> = { ran: false };
    if (!r.refRanOut) {
      const p = linearizationPasses(highs, plan, { windows: r.ref, source: 'optimizer' }, { propose: cfg });
      lp = { ran: true, passes: p.passes.length, bestPass: p.best.pass, stop: p.stop, lpScore: p.best.pass > 0 ? p.best.score : null };
      if (p.best.pass > 0) {
        const lpC = { score: p.best.score, ranOut: p.best.ranOut };
        if (better({ ...lpC } as SolveCandidate, final as unknown as SolveCandidate)) final = { ...lpC, windows: p.best.policy.windows, source: 'lp' };
        const im = improve(plan, { windows: expandPerYear(plan, p.best.policy), source: 'optimizer' }, { maxEvaluations: SOLVE_DEFAULTS.lpBudget });
        lp.improvedScore = im.score;
        if (better({ score: im.score, ranOut: im.ranOut } as SolveCandidate, final as unknown as SolveCandidate)) final = { score: im.score, ranOut: im.ranOut, windows: im.windows, source: 'improved:lp' };
      }
    }
    res.push({ id, cfg, seconds: (performance.now() - t) / 1000, final: final.score, finalRanOut: final.ranOut, source: final.source,
      hash: final.windows ? hash(final.windows) : 'seed', lp, solves: [...solves] });
    writeFileSync(`${out}/run-${tag}.json`, JSON.stringify(res));
  }, 600_000);
}
