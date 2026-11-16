import { afterAll, beforeAll, describe, it } from 'vitest';
import { engineById } from './engines';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { configFromEnv, scoreAndAppend, shardRuns } from './runner';
import { runId } from './scenarios';

/** Shard body shared by src/engine/__study__/scorecard/shard<k>.study.test.ts. Vitest runs files in
 *  parallel, so the corpus is split across SHARD_FILES files; each scores its slice for every engine.
 *  The date is pinned at load, before runs are collected, because goals and ages derive from it. */
export const SHARD_FILES = 8;

export function defineShard(shard: number): void {
  // Only through `pnpm scorecard`: a plain `pnpm test:heavy` must not rewrite the scorecard files.
  if (!process.env.SCORECARD_SET) {
    describe.skip('scorecard shard (run with pnpm scorecard)', () => { it('skipped', () => {}); });
    return;
  }
  pinDate();
  afterAll(unpinDate);
  const cfg0 = configFromEnv();
  beforeAll(async () => { for (const e of cfg0.engines) await engineById(e).setup?.(); });
  const cfg = { ...cfg0, shards: SHARD_FILES };
  const runs = shardRuns(cfg, shard);
  describe(`scorecard ${cfg.set} shard ${shard}/${SHARD_FILES}`, () => {
    for (const engine of cfg.engines) {
      it.each(runs.map((r) => [runId(r), r] as const))(`${engine} · %s`, (_id, run) => {
        scoreAndAppend(cfg, engine, shard, run);
      }, 3_600_000);
    }
  });
}
