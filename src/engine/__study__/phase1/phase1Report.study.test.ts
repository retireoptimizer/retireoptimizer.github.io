// Phase 1 decisive experiment report (redesign-plan §5). Heavy tier: run after
// `pnpm scorecard --set full --engines v1,crude`. Reads v1-full.json and crude-full.json and writes
// docs/optimizer-confidence/phase1-results.md and scorecard/phase1-losses.json. After
// `pnpm scorecard --set full --engines crudeplus --only docs/optimizer-confidence/scorecard/phase1-losses.json`
// (P1.3) it also writes phase1-plus-results.md.
import { expect, it } from 'vitest';
import fs from 'node:fs';
import type { RunRecord } from '../../__scorecard__/metrics';
import { gapLimit } from '../../__scorecard__/gates';
import { matrixId, type MatrixRow } from '../../__scorecard__/scenarioMatrix';
import { readMatrixRows } from '../../__scorecard__/scenarios';
import { SPEND_TOL } from '../../__scorecard__/crude/crude';

const DOCS = 'docs/optimizer-confidence';
const OUT = `${DOCS}/phase1-results.md`;
/** §5: crude counts as matching v1 + verifier within this much (today's $). */
const TIE = 100;
/** §5 proceed threshold: share of runs at or above v1 + verifier − $100. */
const PROCEED_SHARE = 0.95;

type Outcome = 'win' | 'tie' | 'loss' | 'error';
interface Row {
  runId: string; goal: string; dims: string[];
  v1: number; ref: number; crude: number; delta: number;
  /** Earliest Retire: age delta (crude − ref, years); 0 elsewhere. */
  dAge: number;
  outcome: Outcome;
  /** Within the §5 threshold (crude ≥ ref − $100; spend within one bisection tolerance). */
  atThreshold: boolean;
  /** Spend only: strict −$100 version of atThreshold. */
  strict: boolean;
  capped: boolean;
  v1Invalid: boolean;
  note: string;
}

const k = (n: number) => `${n < 0 ? '−' : ''}$${(Math.abs(n) / 1000).toFixed(1)}K`;
const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : '—');
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const GOAL_SHORT: Record<string, string> = { 'max-end-balance': 'Max End', 'max-sustainable-spending': 'Max Spending', 'min-retirement-age': 'Earliest Retire' };

/** Golden/export tags → dimension=value, so they pool with the matrix dimensions. */
const TAG_DIM: Record<string, string> = {
  single: 'household', couple: 'household', coupleDeath: 'household', wideGap: 'household',
  tradHeavy: 'assets', rothHeavy: 'assets', taxableHeavy: 'assets', tight: 'assets',
  pension: 'feature', qcd: 'feature', hsa: 'feature', aca: 'feature', tips: 'feature',
  CA: 'state', NY: 'state', early: 'retireAge', flat: 'returns',
  owned: 'conversions', modeOwned: 'conversions', golden: 'source', export: 'source', matrix: 'source',
};

function dimsFor(r: RunRecord, matrix: Map<string, MatrixRow>): string[] {
  const row = matrix.get(r.scenarioId);
  const out = row ? Object.entries(row).map(([d, v]) => `${d}=${v}`) : [];
  for (const t of r.tags) if (TAG_DIM[t] && !(row && TAG_DIM[t] !== 'source')) out.push(`${TAG_DIM[t]}=${t}`);
  return [...new Set(out)];
}

/** v1 + verifier reference and crude's standing for one run. */
function compare(v: RunRecord, c: RunRecord, dims: string[]): Row {
  const base = { runId: v.runId, goal: v.goal, dims, capped: (c.info?.capped ?? 0) > 0, v1Invalid: v.contractFailures.includes('pre-59-pre-tax'), dAge: 0 };
  if (v.error || c.error) {
    return { ...base, v1: v.metric, ref: NaN, crude: c.metric, delta: NaN, outcome: 'error', atThreshold: false, strict: false, note: v.error ? `v1: ${v.error}` : `crude: ${c.error}` };
  }
  const gap = v.verify?.gap ?? 0;
  if (v.goal === 'max-sustainable-spending') {
    const b = v.verify?.boundary;
    const ref = b?.feasible ? b.probe : v.spend!;
    const bad = c.contractFailures.some((f) => f === 'spend-ran-out' || f === 'legacy-missed');
    const delta = bad ? -Infinity : c.spend! - ref;
    const tol = SPEND_TOL(ref);
    const outcome: Outcome = delta > tol ? 'win' : delta >= -tol ? 'tie' : 'loss';
    return { ...base, v1: v.spend!, ref, crude: c.spend!, delta, outcome, atThreshold: delta >= -tol, strict: delta >= -TIE,
      note: [b?.feasible ? 'verifier funds v1 + tol' : '', bad ? 'crude misses goal' : ''].filter(Boolean).join('; ') };
  }
  if (v.goal === 'min-retirement-age') {
    const b = v.verify?.boundary;
    const refAge = b?.feasible ? v.age! - 1 : v.age!;
    const refMetric = b?.feasible ? b.endValue : v.metric + gap;
    const dAge = c.age! - refAge;
    const delta = c.metric - refMetric;
    const outcome: Outcome = dAge < 0 ? 'win' : dAge > 0 ? 'loss' : delta > TIE ? 'win' : delta >= -TIE ? 'tie' : 'loss';
    const ok = dAge < 0 || (dAge === 0 && delta >= -TIE);
    return { ...base, v1: v.age!, ref: refAge, crude: c.age!, delta, dAge, outcome, atThreshold: ok, strict: ok,
      note: [b?.feasible ? 'verifier funds v1 age − 1' : '', base.v1Invalid ? 'v1 ships pre-59 pre-tax' : ''].filter(Boolean).join('; ') };
  }
  const ref = v.metric + gap;
  const delta = c.metric - ref;
  const outcome: Outcome = delta > TIE ? 'win' : delta >= -TIE ? 'tie' : 'loss';
  return { ...base, v1: v.metric, ref, crude: c.metric, delta, outcome, atThreshold: delta >= -TIE, strict: delta >= -TIE, note: '' };
}

const fmtVal = (r: Row, x: number) => (r.goal === 'min-retirement-age' ? `${x}` : k(x));
const fmtDelta = (r: Row) => (r.goal === 'min-retirement-age'
  ? (r.dAge !== 0 ? `${r.dAge > 0 ? '+' : ''}${r.dAge} yr` : `${k(r.delta)} at equal age`)
  : Number.isFinite(r.delta) ? k(r.delta) : 'fails goal');

function markdown(rows: Row[], v1: RunRecord[], crude: RunRecord[], generated: string): string {
  const L: string[] = [];
  const goals = Object.keys(GOAL_SHORT);
  const n = rows.length;
  const at = rows.filter((r) => r.atThreshold).length;
  const atStrict = rows.filter((r) => r.strict).length;
  const valid = rows.filter((r) => !r.v1Invalid);
  L.push('# Phase 1 — crude seeds + audit moves vs v1 + verifier', '');
  L.push(`Generated ${generated} by \`src/engine/__study__/phase1/phase1Report.study.test.ts\` from \`scorecard/v1-full.json\` and \`scorecard/crude-full.json\` (redesign-plan §5).`, '');
  L.push('**Crude** = fixed seeds (taxable-, pre-tax-, Roth-first; no conversions), each improved by `auditPolicy` at its default configuration; outer goals by v1-style loops (`src/engine/__scorecard__/crude/`).');
  L.push('**v1 + verifier** = Max End: v1 metric + verifier gap. Max Spending: v1 spend, or spend + tolerance when the verifier funds it. Earliest Retire: v1 age, or age − 1 when the verifier funds it (then the verifier\'s end value at that age); otherwise v1 metric + gap at equal age.', '');
  L.push('Ties: Max End and Earliest Retire metrics within $100; Max Spending within one bisection tolerance (max($500, 0.25%)), the grid both searches stop on. Earliest Retire compares age first.', '');

  L.push('## §5 threshold', '');
  L.push('| Measure | Runs | At or above v1 + verifier − $100 | Share | Threshold |', '|---|---|---|---|---|');
  L.push(`| All runs (spend within one tolerance) | ${n} | ${at} | ${pct(at, n)} | ≥ ${PROCEED_SHARE * 100}% |`);
  L.push(`| All runs (spend strictly within $100) | ${n} | ${atStrict} | ${pct(atStrict, n)} | |`);
  L.push(`| Excluding v1 runs that ship pre-59 pre-tax draws | ${valid.length} | ${valid.filter((r) => r.atThreshold).length} | ${pct(valid.filter((r) => r.atThreshold).length, valid.length)} | |`);
  for (const g of goals) {
    const rs = rows.filter((r) => r.goal === g);
    L.push(`| ${GOAL_SHORT[g]} | ${rs.length} | ${rs.filter((r) => r.atThreshold).length} | ${pct(rs.filter((r) => r.atThreshold).length, rs.length)} | |`);
  }
  L.push('');

  L.push('## Wins / ties / losses per goal', '');
  L.push('| Goal | Runs | Wins | Ties | Losses | Errors | Median Δ vs v1 + verifier | Median Δ vs v1 alone |', '|---|---|---|---|---|---|---|---|');
  for (const g of goals) {
    const rs = rows.filter((r) => r.goal === g);
    const c = (o: Outcome) => rs.filter((r) => r.outcome === o).length;
    const fin = rs.filter((r) => Number.isFinite(r.delta));
    const dv1 = fin.map((r) => r.crude - r.v1);
    const unit = (x: number) => (g === 'min-retirement-age' ? `${x} yr` : k(x));
    L.push(`| ${GOAL_SHORT[g]} | ${rs.length} | ${c('win')} | ${c('tie')} | ${c('loss')} | ${c('error')} | ${g === 'min-retirement-age' ? `${median(fin.map((r) => r.dAge))} yr` : k(median(fin.map((r) => r.delta)))} | ${unit(median(dv1))} |`);
  }
  L.push('');

  L.push('## Budget-capped vs converged (crude)', '');
  L.push('A run is *capped* when at least one seed\'s audit in the final solve stopped on its 20K-evaluation budget or round cap instead of converging. Losses concentrated in capped runs point at budget, not at a missing move.', '');
  L.push('| Group | Runs | Losses | Loss rate |', '|---|---|---|---|');
  for (const [label, rs] of [['capped', rows.filter((r) => r.capped)], ['converged', rows.filter((r) => !r.capped)]] as const) {
    L.push(`| ${label} | ${rs.length} | ${rs.filter((r) => r.outcome === 'loss').length} | ${pct(rs.filter((r) => r.outcome === 'loss').length, rs.length)} |`);
  }
  L.push('');

  L.push('## Losses, largest first', '');
  const losses = rows.filter((r) => r.outcome === 'loss' || r.outcome === 'error');
  for (const g of goals) {
    const ls = losses.filter((r) => r.goal === g).sort((a, b) => (b.dAge - a.dAge) || (a.delta - b.delta));
    L.push(`### ${GOAL_SHORT[g]} (${ls.length})`, '');
    if (!ls.length) { L.push('None.', ''); continue; }
    L.push('| Run | v1 | v1 + verifier | Crude | Δ | Capped | Note |', '|---|---|---|---|---|---|---|');
    for (const r of ls) L.push(`| ${r.runId} | ${fmtVal(r, r.v1)} | ${fmtVal(r, r.ref)} | ${fmtVal(r, r.crude)} | ${fmtDelta(r)} | ${r.capped ? 'yes' : ''} | ${r.note} |`);
    L.push('');
  }

  L.push('## Loss rate per tag', '');
  L.push('Golden and export tags are mapped onto the matrix dimensions. Overall rate for reference: ' + pct(losses.length, n) + '. Tags with a loss rate ≥ 2× overall and at least 3 losses are marked ◆.', '');
  const tags = [...new Set(rows.flatMap((r) => r.dims))].sort();
  const overall = losses.length / Math.max(1, n);
  L.push('| Tag | Runs | Losses | Rate | Max End | Max Spending | Earliest Retire |', '|---|---|---|---|---|---|---|');
  for (const t of tags) {
    const rs = rows.filter((r) => r.dims.includes(t));
    const l = rs.filter((r) => r.outcome === 'loss' || r.outcome === 'error').length;
    const per = goals.map((g) => { const x = rs.filter((r) => r.goal === g); return `${x.filter((r) => r.outcome === 'loss' || r.outcome === 'error').length}/${x.length}`; });
    const flag = l >= 3 && l / rs.length >= 2 * overall ? ' ◆' : '';
    L.push(`| ${t}${flag} | ${rs.length} | ${l} | ${pct(l, rs.length)} | ${per.join(' | ')} |`);
  }
  L.push('');

  L.push('## Context: verifier gap, contracts, runtime', '');
  L.push('| Engine | Goal | G4 fails (gap > max($100, 0.01%)) | Median gap | Max gap | Contract failures | Median s/run | Total h |', '|---|---|---|---|---|---|---|---|');
  for (const [name, recs] of [['v1', v1], ['crude', crude]] as const) {
    for (const g of goals) {
      const rs = recs.filter((r) => r.goal === g && !r.error);
      const ver = rs.filter((r) => r.verify);
      const gaps = ver.map((r) => r.verify!.gap);
      const g4 = ver.filter((r) => r.verify!.gap > gapLimit(r.metric)).length;
      const cf: Record<string, number> = {};
      for (const r of rs) for (const f of r.contractFailures) cf[f] = (cf[f] ?? 0) + 1;
      L.push(`| ${name} | ${GOAL_SHORT[g]} | ${ver.length ? `${g4}/${ver.length}` : 'not run'} | ${ver.length ? k(median(gaps)) : '—'} | ${ver.length ? k(Math.max(0, ...gaps)) : '—'} | ${Object.entries(cf).map(([f, c]) => `${f} ${c}`).join(', ') || '0'} | ${median(rs.map((r) => r.seconds)).toFixed(1)} | ${(rs.reduce((s, r) => s + r.seconds, 0) / 3600).toFixed(2)} |`);
    }
  }
  L.push('', 'Crude runs score without stability re-runs or a verifier of their own (Phase 1 decides on quality only); runs scored before that change keep their verifier result, so crude gap columns cover only those. Runtime is engine time for the base run only. Crude has no round-trip collapse or adoption guard, so `round-trip-conversion` failures are expected and are not a Phase 1 criterion.', '');
  return L.join('\n') + '\n';
}

const read = (e: string): RunRecord[] => JSON.parse(fs.readFileSync(`${DOCS}/scorecard/${e}-full.json`, 'utf8'));

/** One comparison row per v1 run against the candidate records. */
function rowsFor(v1: RunRecord[], cand: RunRecord[], name: string): Row[] {
  const cById = new Map(cand.map((r) => [r.runId, r]));
  const matrix = new Map(readMatrixRows().map((r) => [matrixId(r), r]));
  return v1.map((v) => {
    const c = cById.get(v.runId);
    if (!c) throw new Error(`${name} lacks ${v.runId}`);
    return compare(v, c, dimsFor(v, matrix));
  });
}

/** P1.3 input: the runs crude lost (or errored), for `pnpm scorecard --only`. */
export const LOSSES = `${DOCS}/scorecard/phase1-losses.json`;
const PLUS_OUT = `${DOCS}/phase1-plus-results.md`;

it.skipIf(!fs.existsSync(`${DOCS}/scorecard/crude-full.json`))('writes phase1-results.md', () => {
  const v1 = read('v1'), crude = read('crude');
  const rows = rowsFor(v1, crude, 'crude-full.json');
  expect(rows.length).toBe(crude.length);
  fs.writeFileSync(OUT, markdown(rows, v1, crude, new Date().toISOString().slice(0, 10)));
  fs.writeFileSync(LOSSES, JSON.stringify(rows.filter((r) => r.outcome === 'loss' || r.outcome === 'error').map((r) => r.runId), null, 1) + '\n');
});

/** P1.3: crude+ re-scored on crude's losing runs; every other run keeps crude's record. */
function plusMarkdown(before: Row[], after: Row[], rerun: Set<string>, plus: RunRecord[], generated: string): string {
  const L: string[] = [];
  const goals = Object.keys(GOAL_SHORT);
  const share = (rs: Row[]) => `${rs.filter((r) => r.atThreshold).length}/${rs.length} = ${pct(rs.filter((r) => r.atThreshold).length, rs.length)}`;
  L.push('# Phase 1, P1.3 — crude+ (wider seeds, 3× budget) on crude\'s losing runs', '');
  L.push(`Generated ${generated} by \`src/engine/__study__/phase1/phase1Report.study.test.ts\` from \`scorecard/v1-full.json\`, \`crude-full.json\` and \`crudeplus-full.json\` (redesign-plan §0.7, 2026-11-05).`, '');
  L.push('**Crude+** = crude\'s 3 seeds plus v1\'s screens as seeds (4 ordering presets, bracketfill at the 12% and 22% tops; owned conversions: taxable-first with bracket-fill conversions to the 12%, 22% and 24% tops), audit budget 60K per seed. Re-scored only on the ' + rerun.size + ' runs crude lost; the other runs keep crude\'s record (crude+ adds seeds, so it is not expected to lose them). Reference and ties as in `phase1-results.md`.', '');
  L.push('## §5 threshold (crude+ on losses, crude elsewhere)', '');
  L.push('| Scope | Crude | Crude+ | Threshold |', '|---|---|---|---|');
  L.push(`| All runs | ${share(before)} | ${share(after)} | ≥ ${PROCEED_SHARE * 100}% |`);
  L.push(`| Excluding v1 runs that ship pre-59 pre-tax draws | ${share(before.filter((r) => !r.v1Invalid))} | ${share(after.filter((r) => !r.v1Invalid))} | |`);
  for (const g of goals) L.push(`| ${GOAL_SHORT[g]} | ${share(before.filter((r) => r.goal === g))} | ${share(after.filter((r) => r.goal === g))} | |`);
  L.push('');
  const bId = new Map(before.map((r) => [r.runId, r]));
  const re = after.filter((r) => rerun.has(r.runId));
  L.push('## Re-scored runs per goal', '');
  L.push('| Goal | Re-scored | Now at threshold | Still losing | Crude+ worse than crude | Median s/run (crude+) |', '|---|---|---|---|---|---|');
  for (const g of goals) {
    const rs = re.filter((r) => r.goal === g);
    const worse = rs.filter((r) => { const b = bId.get(r.runId)!; return r.dAge > b.dAge || (r.dAge === b.dAge && r.delta < b.delta - TIE); }).length;
    const secs = plus.filter((p) => p.goal === g && !p.error).map((p) => p.seconds);
    L.push(`| ${GOAL_SHORT[g]} | ${rs.length} | ${rs.filter((r) => r.atThreshold).length} | ${rs.filter((r) => !r.atThreshold).length} | ${worse} | ${secs.length ? median(secs).toFixed(1) : '—'} |`);
  }
  L.push('');
  L.push('## Remaining losses, largest first', '');
  const left = re.filter((r) => !r.atThreshold).sort((a, b) => (b.dAge - a.dAge) || (a.delta - b.delta));
  if (!left.length) L.push('None.', '');
  else {
    L.push('| Run | v1 + verifier | Crude Δ | Crude+ Δ | Crude+ capped | Note |', '|---|---|---|---|---|---|');
    for (const r of left) L.push(`| ${r.runId} | ${fmtVal(r, r.ref)} | ${fmtDelta(bId.get(r.runId)!)} | ${fmtDelta(r)} | ${r.capped ? 'yes' : ''} | ${r.note} |`);
    L.push('');
  }
  const cappedRe = re.filter((r) => r.capped);
  L.push(`Crude+ capped (an audit hit 60K) on ${cappedRe.length}/${re.length} re-scored runs; ${cappedRe.filter((r) => !r.atThreshold).length} of them still lose.`, '');
  return L.join('\n') + '\n';
}

it.skipIf(!fs.existsSync(`${DOCS}/scorecard/crudeplus-full.json`))('writes phase1-plus-results.md', () => {
  const v1 = read('v1'), crude = read('crude'), plus = read('crudeplus');
  const rerun = new Set(plus.map((r) => r.runId));
  const pById = new Map(plus.map((r) => [r.runId, r]));
  const before = rowsFor(v1, crude, 'crude-full.json');
  const after = rowsFor(v1, crude.map((r) => pById.get(r.runId) ?? r), 'crude/crudeplus');
  fs.writeFileSync(PLUS_OUT, plusMarkdown(before, after, rerun, plus, new Date().toISOString().slice(0, 10)));
});
