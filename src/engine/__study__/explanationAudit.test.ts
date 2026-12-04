import { afterAll, beforeAll, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import type { RunRecord } from '../__scorecard__/metrics';
import { auditRun, DRIVERS, type RunAudit, type StoredRun, type Verdict } from '../audit/explanationAudit';

/** Explanation audit over the stored scorecard results (redesign session 26). No optimizer runs:
 *  each record's per-year schedule is rebuilt into a plan, measured, and its explanations checked.
 *    HEAVY=1 pnpm vitest run src/engine/__study__/explanationAudit.test.ts
 *  Writes docs/optimizer-confidence/explain-audit/{audit.json,summary.md}. */

const SCORECARD = 'docs/optimizer-confidence/scorecard';
const OUT = 'docs/optimizer-confidence/explain-audit';
/** A rebuilt run counts when it reproduces the stored schedule this closely (today's $). */
const MAX_YEAR_GAP = 50;
const END_GAP_REL = 0.001;

beforeAll(pinDate);
afterAll(unpinDate);

it('explanation audit', () => {
  const scenarios = new Map(fullScenarios().map((s) => [s.id, s]));
  const audits: RunAudit[] = [];
  for (const engine of ['v1', 'v2']) {
    const recs = JSON.parse(fs.readFileSync(path.join(SCORECARD, `${engine}-full.json`), 'utf8')) as RunRecord[];
    for (const rec of recs.slice(0, Number(process.env.AUDIT_LIMIT ?? recs.length))) {
      const sc = scenarios.get(rec.scenarioId);
      if (!sc || rec.error || rec.years.length === 0) continue;
      const run: StoredRun = {
        runId: rec.runId, engine, goal: rec.goal, tags: rec.tags, spend: rec.spend, age: rec.age,
        endValue: rec.endValue, conversionsDisabled: rec.conversionsDisabled, years: rec.years,
      };
      try {
        audits.push(auditRun(sc.plan(), run));
      } catch (e) {
        audits.push({ runId: rec.runId, engine, goal: rec.goal, tags: rec.tags, owned: false, fidelity: { maxYearGap: Infinity, endGap: Infinity, endValue: rec.endValue }, years: [], textIssues: [`audit threw: ${String(e)}`] });
      }
    }
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'audit.json'), JSON.stringify(audits, null, 1));
  fs.writeFileSync(path.join(OUT, 'summary.md'), summarize(audits));
}, 3_600_000);

const faithful = (a: RunAudit) => a.fidelity.maxYearGap <= MAX_YEAR_GAP && a.fidelity.endGap <= Math.max(100, END_GAP_REL * Math.abs(a.fidelity.endValue));

function summarize(audits: RunAudit[]): string {
  const L: string[] = ['# Explanation audit', ''];
  L.push('Each year of each stored scorecard result is measured by probing ±$1K of conversion, the cost change split by driver; ' +
    'a year **binds** when the next dollar costs ≥ 3¢ more than the last one saved (the largest jump names the driver). ' +
    'The conversion note the app shows for that year is read for the driver it claims. Mode-owned runs (a conversion mode sized it) are listed but not judged.', '');
  const verdicts: Verdict[] = ['ok', 'wrong-driver', 'overclaim', 'missed', 'unverified-generic'];
  for (const engine of ['v1', 'v2']) {
    const runs = audits.filter((a) => a.engine === engine);
    const good = runs.filter((a) => faithful(a));
    const owned = good.filter((a) => a.owned);
    L.push(`## ${engine}`, '');
    L.push(`Runs ${runs.length}; rebuilt faithfully ${good.length} (owned ${owned.length}); excluded ${runs.length - good.length}.`, '');
    const ys = owned.flatMap((a) => a.years);
    const converting = (y: (typeof ys)[number]) => y.conv > 1;
    L.push('| Verdict (owned years) | Converting years | Zero years | Runs with ≥ 1 |', '|---|---|---|---|');
    for (const v of verdicts) {
      const n = (p: (y: (typeof ys)[number]) => boolean) => ys.filter((y) => y.verdict === v && p(y)).length;
      L.push(`| ${v} | ${n(converting)} | ${n((y) => !converting(y))} | ${owned.filter((a) => a.years.some((y) => y.verdict === v)).length} |`);
    }
    L.push('', '**What the measurement found, by driver** (owned years; binding = sized the conversion, zero-cost = largest non-bracket cost of converting in a year that converts nothing):', '');
    L.push('| Driver | Binding years | …explained | Zero-years cost driver | …explained |', '|---|---|---|---|---|');
    for (const d of [...DRIVERS, 'balance' as const]) {
      const bind = ys.filter((y) => (y.measured.kind === 'binding' && y.measured.driver === d) || (d === 'balance' && y.measured.kind === 'balance'));
      const zc = ys.filter((y) => y.measured.kind === 'zero-cost' && y.measured.driver === d);
      if (bind.length + zc.length === 0) continue;
      const okN = (xs: typeof ys) => xs.filter((y) => y.verdict === 'ok').length;
      L.push(`| ${d} | ${bind.length} | ${okN(bind)} | ${zc.length} | ${okN(zc)} |`);
    }
    const interior = ys.filter((y) => y.measured.kind === 'interior').length;
    L.push('', `Interior years (converting, nothing binds — a cross-year trade-off): ${interior}.`, '');
    const issues = new Map<string, string[]>();
    for (const a of good) for (const t of a.textIssues) { const k = t.split(' — ')[0]; issues.set(k, [...(issues.get(k) ?? []), a.runId]); }
    L.push('**Rationale / insight statements contradicted by the plan** (all faithful runs):', '');
    if (issues.size === 0) L.push('None.');
    else { L.push('| Issue | Runs | Examples |', '|---|---|---|'); for (const [k, v] of [...issues].sort((x, y) => y[1].length - x[1].length)) L.push(`| ${k} | ${v.length} | ${v.slice(0, 3).join('; ')} |`); }
    L.push('', '**Examples**', '');
    for (const v of ['wrong-driver', 'missed', 'overclaim'] as Verdict[]) {
      const ex = owned.flatMap((a) => a.years.filter((y) => y.verdict === v).map((y) => ({ a, y }))).slice(0, 4);
      for (const { a, y } of ex) {
        const m = y.measured.kind === 'binding' ? `binding ${y.measured.driver} (+${Math.round(y.measured.kink * 100)}¢)` : y.measured.kind === 'zero-cost' ? `zero year, cost driver ${y.measured.driver}` : y.measured.kind;
        L.push(`- **${v}** — ${a.runId}, age ${y.age}, conv $${Math.round(y.conv).toLocaleString()}: measured ${m}; note: “${y.note.slice(0, 220)}${y.note.length > 220 ? '…' : ''}”`);
      }
    }
    L.push('');
  }
  const excluded = audits.filter((a) => !faithful(a));
  L.push('## Excluded (rebuild did not reproduce the stored schedule)', '');
  for (const a of excluded.slice(0, 40)) L.push(`- ${a.engine} ${a.runId}: max year gap ${a.fidelity.maxYearGap.toFixed(0)}, end gap ${a.fidelity.endGap.toFixed(0)}${a.textIssues.some((t) => t.startsWith('audit threw')) ? ` (${a.textIssues[0].slice(0, 120)})` : ''}`);
  if (excluded.length > 40) L.push(`- … ${excluded.length - 40} more`);
  return L.join('\n') + '\n';
}
