#!/usr/bin/env node
// Optimizer scorecard driver (docs/optimizer-confidence/redesign-plan.md §4.5).
//   pnpm scorecard [--set core|full|user] [--engines v1,v2] [--workers N] [--only runs.json] [--report-only] [--backfill-policy]
// Scores every run in the set for each engine (8 parallel shard files), then merges and writes
// docs/optimizer-confidence/scorecard/{<engine>-<set>.json, summary-*.md, diff-<set>.md, report-<set>.html}.
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : dflt;
};
const env = {
  ...process.env,
  HEAVY: '1',
  SCORECARD_SET: opt('set', 'core'),
  SCORECARD_ENGINES: opt('engines', 'v1'),
  // --only runs.json: score just the listed run ids (no HTML report or diff for a subset).
  ...(opt('only', null) ? { SCORECARD_ONLY: opt('only', null) } : {}),
  // --backfill-policy: attach policy windows to stored records (one engine re-run each, hash-checked; no re-scoring).
  ...(args.includes('--backfill-policy') ? { SCORECARD_BACKFILL_POLICY: '1' } : {}),
};
// --workers N: at most N shard files at once, at low CPU priority, so the machine stays usable.
const workers = opt('workers', null);
const vitest = (filter) => {
  const cmd = ['pnpm', 'exec', 'vitest', 'run', '--project', 'opt', filter, ...(workers ? [`--maxWorkers=${workers}`] : [])];
  const [bin, ...rest] = workers ? ['nice', '-n', '19', ...cmd] : cmd;
  return spawnSync(bin, rest, { stdio: 'inherit', env }).status ?? 1;
};

console.log(`scorecard: set=${env.SCORECARD_SET} engines=${env.SCORECARD_ENGINES}${workers ? ` workers=${workers} (nice 19)` : ''}`);
if (!args.includes('--report-only')) {
  const s = vitest('src/engine/__study__/scorecard/shard');
  if (s !== 0) console.error('scorecard: some shard runs failed; reporting what finished');
}
process.exit(vitest('src/engine/__study__/scorecard/report'));
