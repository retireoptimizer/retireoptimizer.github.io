// Optimizer scorecard report (redesign-plan §4.5). Run through `pnpm scorecard`, after the shards.
import { it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { OUT_DIR, configFromEnv, mergeShards } from '../../__scorecard__/runner';
import { diffMarkdown, htmlReport, summaryMarkdown } from '../../__scorecard__/report';
import type { RunRecord } from '../../__scorecard__/metrics';

it.skipIf(!process.env.SCORECARD_SET)('merges shards and writes the scorecard reports', () => {
  const cfg = configFromEnv();
  const generated = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const byEngine: Record<string, RunRecord[]> = {};
  for (const e of cfg.engines) {
    byEngine[e] = mergeShards(cfg, e);
    fs.writeFileSync(path.join(OUT_DIR, `summary-${e}-${cfg.set}.md`), summaryMarkdown(e, cfg.set, byEngine[e], generated));
  }
  const [base, cand] = [process.env.SCORECARD_BASE ?? cfg.engines[0], process.env.SCORECARD_CAND ?? cfg.engines[1]];
  if (cand && byEngine[base] && byEngine[cand]) {
    fs.writeFileSync(path.join(OUT_DIR, `diff-${cfg.set}.md`), diffMarkdown(base, cand, cfg.set, byEngine[base], byEngine[cand], generated));
  }
  fs.writeFileSync(path.join(OUT_DIR, `report-${cfg.set}.html`), htmlReport(cfg.set, byEngine, generated));
});
