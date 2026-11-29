/** P3.4 D3 re-timing: v1 and v2 on the full set under identical conditions. Each shard
 *  process runs both engines back to back on every run, alternating which goes first, so both see
 *  the same load; shards are separate processes (not niced). Results: `$TIMING_OUT/timing-<k>.json`.
 *  `TIMING_GOALS=all` times every goal's runs (G9, P4.6 → phase4-timing[-pool<n>].md, by goal); default Max End only.
 *    TIMING_OUT=<dir> TIMING_SHARD=<k> HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming   (k = 0, 1 in parallel)
 *    TIMING_OUT=<dir> HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/engineTiming                     (merge → phase3-timing[-pool<n>].md)
 *  `TIMING_SHARDS` (default 2) sets the shard count; `TIMING_POOL=<n>` runs v2's seed improves on an n-worker
 *  pool (`improvePool.ts`, D3 parallel seeds) instead of in process.
 *  Research output, no assertions. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { runsFor } from '../__scorecard__/scenarios';
import type { UserGoal } from '../recommender';
import { engineById } from '../__scorecard__/engines';
import { v2Optimize, v2OptimizeParallel, v2Setup } from '../__scorecard__/v2';
import { createImprovePool, type ImprovePool } from '../__scorecard__/improvePool';
import type { RunRecord } from '../__scorecard__/metrics';
import { D3_MEDIAN_MAX_END } from '../__scorecard__/gates';

const SHARDS = Number(process.env.TIMING_SHARDS ?? 2);
const POOL = Number(process.env.TIMING_POOL ?? 0);
const ALL_GOALS = process.env.TIMING_GOALS === 'all';
/** Sequential v2 → phase3-timing.md; pooled → phase3-timing-pool<n>.md (all goals: phase4-timing…). */
const outFile = (pool: number) => `docs/optimizer-confidence/phase${ALL_GOALS ? 4 : 3}-timing${pool ? `-pool${pool}` : ''}.md`;
const RUNS = runsFor('full').filter((r) => ALL_GOALS || r.goal === 'max-end-balance');
const out = process.env.TIMING_OUT;
const shard = process.env.TIMING_SHARD;

interface Timing { pool: number; id: string; goal: UserGoal; v1: number; v2: number; v1Metric: number; v2Metric: number; v2Seeds: number; v2Lp: number; first: 'v1' | 'v2';
  /** Goal's answer: spend (Max Spending), age (Earliest Retire); absent for Max End. */
  v1Answer?: number; v2Answer?: number }

const secs = async (f: () => unknown) => { const t = performance.now(); const r = await f(); return [(performance.now() - t) / 1000, r] as const; };
const quant = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const f1 = (n: number) => n.toFixed(1);

if (!out) describe.skip('engine timing (set TIMING_OUT)', () => { it('skipped', () => {}); });
else if (shard != null) {
  pinDate();
  afterAll(unpinDate);
  let pool: ImprovePool | null = null;
  beforeAll(async () => { await v2Setup(); if (POOL > 0) pool = await createImprovePool(POOL); }, 120_000);
  afterAll(async () => { await pool?.close(); });
  const k = Number(shard);
  // Position within the shard alternates the order (the global index would tie the order to the shard).
  const runs = RUNS.filter((_, i) => i % SHARDS === k).map((r, j) => [r, j] as const);
  const res: Timing[] = [];
  it.each(runs.map(([r, j]) => [`${r.scenario.id} · ${r.goal}`, r, j] as const))('%s', async (_, run, j) => {
    const { scenario: sc, goal } = run;
    const v1 = () => secs(() => engineById('v1').optimize(sc.plan(), goal));
    const v2 = () => secs(() => (pool ? v2OptimizeParallel(sc.plan(), goal, pool.runner) : v2Optimize(sc.plan(), goal)));
    const first = j % 2 === 0 ? 'v1' : 'v2';
    let a, b;
    if (first === 'v1') { a = await v1(); b = await v2(); } else { b = await v2(); a = await v1(); }
    const r1 = a[1] as ReturnType<ReturnType<typeof engineById>['optimize']>, r2 = b[1] as ReturnType<typeof v2Optimize>;
    const answer = (r: { recommendedAnnualSpend?: number; solvedRetirementAge?: number }) =>
      goal === 'max-sustainable-spending' ? r.recommendedAnnualSpend : goal === 'min-retirement-age' ? r.solvedRetirementAge : undefined;
    res.push({
      pool: POOL, id: sc.id, goal, v1: a[0], v2: b[0], v1Metric: r1.metric, v2Metric: r2.metric, v2Seeds: r2.v2.secSeeds, v2Lp: r2.v2.secLp, first,
      v1Answer: answer(r1), v2Answer: answer(r2),
    });
    writeFileSync(`${out}/timing-${k}.json`, JSON.stringify(res));
  }, 3_600_000);
} else {
  it('merge', () => {
    const rows: Timing[] = Array.from({ length: SHARDS }, (_, k) => `${out}/timing-${k}.json`).filter(existsSync)
      .flatMap((f) => JSON.parse(readFileSync(f, 'utf8')) as Timing[])
      .map((r) => ({ ...r, goal: r.goal ?? 'max-end-balance' }));
    const rec = (f: string) => new Map((JSON.parse(readFileSync(`docs/optimizer-confidence/scorecard/${f}`, 'utf8')) as RunRecord[])
      .map((r) => [`${r.scenarioId} · ${r.goal}`, r]));
    const v1rec = rec('v1-full.json'), v2rec = rec('v2-full.json');
    const key = (r: Timing) => `${r.id} · ${r.goal}`;
    const cap = (r: Timing) => Math.max(1.2 * r.v1, 60);
    /** Same output as the scorecard record: metric ±$1, and the goal's spend (±$1) or age. */
    const same = (r: Timing, m: number, a: number | undefined, x: RunRecord | undefined) => x != null && Math.abs(m - x.metric) <= 1
      && (r.goal === 'max-sustainable-spending' ? Math.abs((a ?? NaN) - (x.spend ?? NaN)) <= 1 : r.goal === 'min-retirement-age' ? a === x.age : true);
    const summary = (label: string, rs: Timing[]) => {
      const v1 = rs.map((r) => r.v1), v2 = rs.map((r) => r.v2);
      const breaches = rs.filter((r) => r.v2 > cap(r));
      const ratio = rs.map((r) => r.v2 / r.v1);
      const v1Same = rs.filter((r) => same(r, r.v1Metric, r.v1Answer, v1rec.get(key(r)))).length;
      const v2Same = rs.filter((r) => same(r, r.v2Metric, r.v2Answer, v2rec.get(key(r)))).length;
      const recV1 = rs.map((r) => v1rec.get(key(r))?.seconds ?? NaN);
      const cap1 = rs.every((r) => r.goal === 'max-end-balance') ? D3_MEDIAN_MAX_END : 1;
      return [
        `### ${label}`,
        '',
        `- Runs: ${rs.length}. Outputs match the scorecard files: v1 ${v1Same}/${rs.length}, v2 ${v2Same}/${rs.length} (metric ±$1; spend ±$1 / age).`,
        `- v1: median ${f1(quant(v1, 0.5))} s, p95 ${f1(quant(v1, 0.95))}, max ${f1(Math.max(...v1))} (recorded in v1-full.json: median ${f1(quant(recV1, 0.5))}, p95 ${f1(quant(recV1, 0.95))}, max ${f1(Math.max(...recV1))}).`,
        `- v2: median ${f1(quant(v2, 0.5))} s, p95 ${f1(quant(v2, 0.95))}, max ${f1(Math.max(...v2))}; seeds stage median ${f1(quant(rs.map((r) => r.v2Seeds), 0.5))} s, LP stage median ${f1(quant(rs.map((r) => r.v2Lp), 0.5))} s. Total v1 ${f1(v1.reduce((a, b) => a + b, 0))} s, v2 ${f1(v2.reduce((a, b) => a + b, 0))} s.`,
        `- v2 / v1 per run: median ${quant(ratio, 0.5).toFixed(2)}×, p95 ${quant(ratio, 0.95).toFixed(2)}×; v2 faster on ${ratio.filter((x) => x < 1).length}/${rs.length}.`,
        `- D3 (per-run v2 / v1 median ≤ ${cap1.toFixed(2)}×: ${quant(ratio, 0.5) <= cap1 ? 'pass' : 'FAIL'}; p95 ≤ v1: ${quant(v2, 0.95) <= quant(v1, 0.95) ? 'pass' : 'FAIL'}; per-case max(1.2× v1, 60 s): ${breaches.length} breach(es)${breaches.length ? ` — ${breaches.map((r) => `${key(r)} ${f1(r.v2)} s vs ${f1(cap(r))}`).join('; ')}` : ''}).`,
        '',
      ];
    };
    const goals = [...new Set(rows.map((r) => r.goal))];
    const lines = [
      `# ${ALL_GOALS ? 'P4.6 G9' : 'P3.4 D3'} re-timing — v1 vs v2, ${ALL_GOALS ? 'all goals' : 'Max End'}, full set, identical conditions`,
      '',
      `Generated by \`src/engine/__study__/engineTiming.study.test.ts\`. Node, ${SHARDS} shard process(es) in parallel (not niced),`,
      'each running v1 then v2 (or v2 then v1, alternating per run) on the same plan and goal back to back. v1 = `optimizeStrategy`',
      `with the scorecard's app options; v2 = ${rows[0]?.pool ? `\`v2OptimizeParallel\`, seed improves on a ${rows[0].pool}-worker pool` : '`v2Optimize`'} (HiGHS loaded once per process).`,
      '',
      '## Result',
      '',
      ...(goals.length > 1 ? summary('All goals', rows) : []),
      ...goals.flatMap((g) => summary(g, rows.filter((r) => r.goal === g))),
      '## Every run',
      '',
      '| Run | v1 s | v2 s | v2 / v1 | v2 seeds s | v2 LP s | v1 recorded s | first |',
      '|---|---|---|---|---|---|---|---|',
      ...[...rows].sort((a, b) => b.v2 / b.v1 - a.v2 / a.v1).map((r) =>
        `| ${key(r)} | ${f1(r.v1)} | ${f1(r.v2)} | ${(r.v2 / r.v1).toFixed(2)} | ${f1(r.v2Seeds)} | ${f1(r.v2Lp)} | ${f1(v1rec.get(key(r))?.seconds ?? NaN)} | ${r.first} |`),
      '',
    ];
    writeFileSync(outFile(rows[0]?.pool ?? 0), lines.join('\n'));
  });
}
