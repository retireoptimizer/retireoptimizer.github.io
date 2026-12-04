// Optimizer scorecard report (redesign-plan §4.5). Run through `pnpm scorecard`, after the shards.
import { expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { OUT_DIR, configFromEnv, mergeShards, selectedRuns } from '../../__scorecard__/runner';
import { diffMarkdown, htmlReport, summaryMarkdown } from '../../__scorecard__/report';
import type { RunRecord } from '../../__scorecard__/metrics';
import { runId } from '../../__scorecard__/scenarios';

it.skipIf(!process.env.SCORECARD_SET)('merges shards and writes the scorecard reports', () => {
  const cfg = configFromEnv();
  const generated = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const byEngine: Record<string, RunRecord[]> = {};
  const missing: Record<string, string[]> = {};
  for (const e of cfg.engines) {
    byEngine[e] = mergeShards(cfg, e);
    const have = new Set(byEngine[e].map((r) => r.runId));
    missing[e] = selectedRuns(cfg).map(runId).filter((id) => !have.has(id));
    fs.writeFileSync(path.join(OUT_DIR, `summary-${e}-${cfg.set}.md`), summaryMarkdown(e, cfg.set, byEngine[e], generated, missing[e]));
  }
  const [base, cand] = [process.env.SCORECARD_BASE ?? cfg.engines[0], process.env.SCORECARD_CAND ?? cfg.engines[1]];
  if (cand && !cfg.only && byEngine[base] && byEngine[cand]) {
    fs.writeFileSync(path.join(OUT_DIR, `diff-${cfg.set}.md`), diffMarkdown(base, cand, cfg.set, byEngine[base], byEngine[cand], generated));
  }
  // A subset run (SCORECARD_ONLY) must not overwrite the set's full report.
  if (!cfg.only) fs.writeFileSync(path.join(OUT_DIR, `report-${cfg.set}.html`), htmlReport(cfg.set, byEngine, generated));
  // A run absent from every shard (killed or interrupted) must not pass as a clean baseline.
  expect(missing).toEqual(Object.fromEntries(cfg.engines.map((e) => [e, []])));
});
