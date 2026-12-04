import fs from 'node:fs';
import path from 'node:path';
import { fullScenarios } from './scenarios';
import { OUT_DIR } from './runner';
import type { RunRecord } from './metrics';
import { auditRun, type RunAudit, type StoredRun } from '../audit/explanationAudit';

/** The explanation audit over the stored full-scorecard results (`scorecard/<engine>-full.json`): every
 *  record rebuilt and audited, no optimizer runs. Call with the date pinned (ages follow the calendar). */
export function auditStoredRuns(engines: string[] = ['v1', 'v2'], limit = Infinity): RunAudit[] {
  const scenarios = new Map(fullScenarios().map((s) => [s.id, s]));
  const out: RunAudit[] = [];
  for (const engine of engines) {
    const recs = JSON.parse(fs.readFileSync(path.join(OUT_DIR, `${engine}-full.json`), 'utf8')) as RunRecord[];
    for (const rec of recs.slice(0, limit)) {
      const sc = scenarios.get(rec.scenarioId);
      if (!sc || rec.error || rec.years.length === 0) continue;
      const run: StoredRun = {
        runId: rec.runId, engine, goal: rec.goal, tags: rec.tags, spend: rec.spend, age: rec.age,
        endValue: rec.endValue, conversionsDisabled: rec.conversionsDisabled, years: rec.years,
        ...(rec.policy ? { policy: rec.policy } : {}), ...(rec.baselinePolicy ? { baselinePolicy: rec.baselinePolicy } : {}),
      };
      try {
        out.push(auditRun(sc.plan(), run));
      } catch (e) {
        out.push({ runId: rec.runId, engine, goal: rec.goal, tags: rec.tags, owned: false, fidelity: { maxYearGap: Infinity, endGap: Infinity, endValue: rec.endValue }, years: [], textIssues: [`audit threw — ${String(e)}`] });
      }
    }
  }
  return out;
}

/** A rebuilt run is judged when it reproduces the stored schedule: every year but the last within $50
 *  (today's $), end value within max($100, 0.1 %). */
export const faithful = (a: RunAudit): boolean =>
  a.fidelity.maxYearGap <= 50 && a.fidelity.endGap <= Math.max(100, 0.001 * Math.abs(a.fidelity.endValue));
