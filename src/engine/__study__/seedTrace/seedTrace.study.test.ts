/** P3.4 run 3 study: per-improve traces of v2's solve on the full set, Max End, so seed-stage
 *  runtime levers (budget cap, basin dedupe, early stop) can be scored offline. Writes
 *  `$SEED_TRACE_OUT/trace-<shard>.json`; shard = `SEED_TRACE_SHARD` of `TRACE_SHARDS`. Run one process per shard
 *  (~35 min for both, 2 at a time):
 *    SEED_TRACE_OUT=<dir> SEED_TRACE_SHARD=<k> HEAVY=1 nice -n 19 pnpm exec vitest run --project opt src/engine/__study__/seedTrace */
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { pinDate, unpinDate } from '../../__regression__/snapshotUtil';
import { fullScenarios } from '../../__scorecard__/scenarios';
import { optimizerInput } from '../../strategy/optimizerInput';
import { solve } from '../../optimizer2/core/solve';
import { loadHighs, setHighsLoader, type Highs } from '../../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../../optimizer2/propose/lp/highsNode';

const TRACE_SHARDS = 2;
const hash = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 16);

const out = process.env.SEED_TRACE_OUT;
const shard = Number(process.env.SEED_TRACE_SHARD ?? 0);
if (!out) describe.skip('seed trace (set SEED_TRACE_OUT)', () => { it('skipped', () => {}); });
else {
  pinDate();
  afterAll(unpinDate);
  let highs: Highs;
  beforeAll(async () => { setHighsLoader(nodeHighsLoader); highs = await loadHighs(); });
  const scs = fullScenarios().filter((_, k) => k % TRACE_SHARDS === shard);
  const res: unknown[] = [];
  it.each(scs.map((s) => [s.id, s] as const))('%s', (id, sc) => {
    const plan = optimizerInput(sc.plan());
    const improves: unknown[] = [];
    const s = solve(plan, {
      highs,
      onImprove: (source, r, rounds, seconds) => improves.push({
        source, base: r.baseScore, baseRanOut: r.baseRanOut, score: r.score, ranOut: r.ranOut, evaluations: r.evaluations,
        converged: r.converged, seconds, finalKey: hash(JSON.stringify(r.windows)),
        moves: r.moves.map((m) => [m.at, m.gain]), rounds: rounds.map((x) => [x.round, hash(x.key), x.evaluations, x.score]),
      }),
    });
    res.push({ id, best: s.best.source, bestScore: s.best.score, bestRanOut: s.best.ranOut, candidates: s.candidates, lp: s.lp, seconds: s.seconds, evaluations: s.evaluations, improves });
    writeFileSync(`${out}/trace-${shard}.json`, JSON.stringify(res));
  }, 3_600_000);
}
