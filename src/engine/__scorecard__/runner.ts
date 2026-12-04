import fs from 'node:fs';
import path from 'node:path';
import { engineById } from './engines';
import { backfillPolicy, recordKey, scoreRun, type RunRecord, type ScoreOptions } from './metrics';
import { runsFor, runId, type Run, type ScenarioSet } from './scenarios';

/** Scorecard runner (redesign-plan §4.5).
 *
 *  Configuration comes from the environment so `scripts/scorecard.mjs` can drive Vitest:
 *    SCORECARD_SET      core | full | user                       (default core)
 *    SCORECARD_ENGINES  comma list of engine ids                  (default v1)
 *    SCORECARD_SHARDS   number of shard files taking part         (default 8)
 *    SCORECARD_ONLY     JSON file listing run ids: score only those (optional)
 *
 *  Each shard scores runs i where i % SHARDS === shard and appends records to
 *  scorecard/raw/<engine>-<set>-<shard>.json after every run, so an interrupted run resumes.
 *  `mergeShards` folds raw files into scorecard/<engine>-<set>.json. A record is reused when its
 *  key (engine code hash + plan + goal + scorecard version) matches: a frozen engine is scored once. */

export const OUT_DIR = 'docs/optimizer-confidence/scorecard';
const RAW_DIR = path.join(OUT_DIR, 'raw');

export interface ScorecardConfig { set: ScenarioSet; engines: string[]; shards: number; only?: string[]; backfillPolicy?: boolean; }

export function configFromEnv(): ScorecardConfig {
  const set = (process.env.SCORECARD_SET ?? 'core') as ScenarioSet;
  if (!['core', 'full', 'user'].includes(set)) throw new Error(`SCORECARD_SET must be core|full|user, got ${set}`);
  return {
    set,
    engines: (process.env.SCORECARD_ENGINES ?? 'v1').split(',').map((s) => s.trim()).filter(Boolean),
    shards: Number(process.env.SCORECARD_SHARDS ?? 8),
    ...(process.env.SCORECARD_ONLY ? { only: JSON.parse(fs.readFileSync(process.env.SCORECARD_ONLY, 'utf8')) as string[] } : {}),
    ...(process.env.SCORECARD_BACKFILL_POLICY ? { backfillPolicy: true } : {}),
  };
}

/** Checks per set: the core set also re-runs for determinism and idempotence. */
export function optionsFor(set: ScenarioSet): ScoreOptions {
  return set === 'core' ? { determinism: true, idempotence: true } : { determinism: false, idempotence: false };
}

export const mergedFile = (engine: string, set: ScenarioSet) => path.join(OUT_DIR, `${engine}-${set}.json`);
const rawFile = (engine: string, set: ScenarioSet, shard: number) => path.join(RAW_DIR, `${engine}-${set}-${shard}.json`);

const readJson = <T>(f: string, fallback: T): T => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fallback);

/** Shards read each other's raw files for the cache while they write their own, so a write must
 *  never be visible half-done: write a temp file, then rename (atomic on one filesystem). */
function writeAtomic(f: string, data: string): void {
  const tmp = `${f}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, f);
}

export function readRecords(engine: string, set: ScenarioSet): RunRecord[] {
  return readJson<RunRecord[]>(mergedFile(engine, set), []);
}

/** Cached records by key: the merged file plus any raw shard files from an interrupted run. */
function cache(engine: string, set: ScenarioSet): Map<string, RunRecord> {
  const m = new Map<string, RunRecord>();
  const add = (rs: RunRecord[]) => { for (const r of rs) if (r.key && !r.error) m.set(r.key, r); };
  add(readRecords(engine, set));
  if (fs.existsSync(RAW_DIR)) {
    for (const f of fs.readdirSync(RAW_DIR)) if (f.startsWith(`${engine}-${set}-`) && f.endsWith('.json')) add(readJson<RunRecord[]>(path.join(RAW_DIR, f), []));
  }
  return m;
}

/** The set's runs, narrowed to `only` when given. */
export function selectedRuns(cfg: ScorecardConfig): Run[] {
  const only = cfg.only && new Set(cfg.only);
  return only ? runsFor(cfg.set).filter((r) => only.has(runId(r))) : runsFor(cfg.set);
}

export function shardRuns(cfg: ScorecardConfig, shard: number): Run[] {
  return selectedRuns(cfg).filter((_, i) => i % cfg.shards === shard);
}

/** Score one run (or reuse its cached record) and append it to this shard's raw file. */
export function scoreAndAppend(cfg: ScorecardConfig, engineId: string, shard: number, run: Run): RunRecord {
  const engine = engineById(engineId);
  const key = recordKey(engine, run.scenario.plan(), run.goal);
  const hit = key ? cache(engineId, cfg.set).get(key) : undefined;
  // Backfill: the merged record for this run (cached or not), its policy attached; never re-scored.
  const stored = cfg.backfillPolicy ? readRecords(engineId, cfg.set).find((r) => r.runId === runId(run)) : undefined;
  const rec = stored ? backfillPolicy(stored, run, engine) : hit ?? scoreRun(run, engine, { ...optionsFor(cfg.set), ...engine.scoreOptions });
  fs.mkdirSync(RAW_DIR, { recursive: true });
  const f = rawFile(engineId, cfg.set, shard);
  const existing = readJson<RunRecord[]>(f, []).filter((r) => r.runId !== rec.runId);
  writeAtomic(f, JSON.stringify([...existing, rec]));
  return rec;
}

/** Fold raw shard files into the merged file, keeping only runs in the current corpus. The corpus is the
 *  whole set, not an `--only` subset: a subset run updates its runs and keeps every other record. */
export function mergeShards(cfg: ScorecardConfig, engineId: string): RunRecord[] {
  const want = new Set(runsFor(cfg.set).map(runId));
  const byRun = new Map(readRecords(engineId, cfg.set).map((r) => [r.runId, r]));
  if (fs.existsSync(RAW_DIR)) {
    for (const f of fs.readdirSync(RAW_DIR)) {
      if (!f.startsWith(`${engineId}-${cfg.set}-`) || !f.endsWith('.json')) continue;
      for (const r of readJson<RunRecord[]>(path.join(RAW_DIR, f), [])) byRun.set(r.runId, r);
      fs.rmSync(path.join(RAW_DIR, f));
    }
  }
  const out = [...byRun.values()].filter((r) => want.has(r.runId)).sort((a, b) => a.runId.localeCompare(b.runId));
  fs.mkdirSync(OUT_DIR, { recursive: true });
  writeAtomic(mergedFile(engineId, cfg.set), JSON.stringify(out, null, 1) + '\n');
  return out;
}
