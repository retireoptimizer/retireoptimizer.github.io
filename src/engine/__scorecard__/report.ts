import type { RunRecord, YearRow } from './metrics';
import { headline } from './metrics';
import { allGates, pairRecords, stats, type GateResult, type Pair } from './gates';

/** Scorecard reports (redesign-plan §4.5): a markdown summary/diff and a per-scenario HTML report. */

const k = (n: number | null | undefined) => (n == null || !Number.isFinite(n) ? '—' : `${n < 0 ? '-' : ''}$${(Math.abs(n) / 1000).toFixed(1)}K`);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const icon = (s: GateResult['status']) => (s === 'pass' ? '✅' : s === 'fail' ? '❌' : '—');

/** The goal's headline as text. */
export function headlineText(r: RunRecord): string {
  if (r.error) return 'error';
  if (r.goal === 'max-sustainable-spending') return `${k(r.spend)}/yr`;
  if (r.goal === 'min-retirement-age') return `age ${r.age}`;
  return k(r.metric);
}

function gateTable(gates: GateResult[]): string[] {
  const out = ['| Gate | Status | Checked | Failures | Note |', '|---|---|---|---|---|'];
  for (const g of gates) out.push(`| ${g.id} ${g.name} | ${icon(g.status)} | ${g.checked} | ${g.failures.length} | ${g.note ?? ''} |`);
  const failed = gates.filter((g) => g.failures.length);
  if (failed.length) {
    out.push('', '<details><summary>Gate failures</summary>', '');
    for (const g of failed) {
      out.push(`**${g.id} ${g.name}**`, '');
      for (const f of g.failures.slice(0, 40)) out.push(`- ${f.runId}: ${f.detail}`);
      if (g.failures.length > 40) out.push(`- … ${g.failures.length - 40} more`);
      out.push('');
    }
    out.push('</details>');
  }
  return out;
}

const maxDist = (r: RunRecord) => (r.stability ? Math.max(0, ...Object.values(r.stability).map((s) => s.dist)) : NaN);

/** One engine's records: gate status and a per-run table. */
export function summaryMarkdown(engine: string, set: string, recs: RunRecord[], generated: string, missing: string[] = []): string {
  const secs = recs.filter((r) => !r.error).map((r) => r.seconds);
  const lines = [
    `# Scorecard — ${engine}, ${set} set`, '',
    `Generated ${generated} by \`pnpm scorecard\`. ${recs.length} runs, ${recs.filter((r) => r.error).length} errors, ${missing.length} missing. ` +
    `Wall time median ${stats.median(secs).toFixed(1)}s, p95 ${stats.quantile(secs, 0.95).toFixed(1)}s, total ${secs.reduce((a, b) => a + b, 0).toFixed(0)}s.`, '',
    '- **gap**: what the independent verifier recovers (lower bound on suboptimality). **floor − metric > 0**: a constant split or preset beats the result.',
    '- **boundary**: Max Spending at spend + tolerance / Earliest Retire one year earlier. "feasible" = the goal stopped short.',
    '- **dist**: largest policy distance across the four input nudges (spend ±0.5%, returns ±0.25 pt).', '',
    ...(missing.length ? ['## Missing runs (re-run `pnpm scorecard` to fill)', '', ...missing.map((id) => `- ${id}`), ''] : []),
    '## Gates', '', ...gateTable(allGates(recs)), '',
    '## Runs', '',
    '| run | headline | end value | gap | gap % | floor − metric | boundary | inv → after | dist | contracts | secs | evals |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...recs.map((r) => {
      const v = r.verify;
      const b = v?.boundary ? `${r.goal === 'min-retirement-age' ? `age ${v.boundary.probe}` : k(v.boundary.probe)}: ${v.boundary.feasible ? '**feasible**' : 'infeasible'}` : '—';
      return `| ${r.runId} | ${headlineText(r)} | ${k(r.endValue)} | ${k(v?.gap)} | ${v ? v.gapPct.toFixed(3) + '%' : '—'} | ${k(v?.floorMargin)} | ${b} | ${v ? `${v.inversionsBefore} → ${v.inversionsAfter}` : '—'} | ${Number.isFinite(maxDist(r)) ? maxDist(r).toFixed(3) : '—'} | ${r.contractFailures.join(', ') || 'ok'} | ${r.seconds.toFixed(1)} | ${r.evaluations} |`;
    }),
    '',
  ];
  return lines.join('\n');
}

/** Baseline vs candidate: win/tie/loss per goal, every loss, gates and runtime. */
export function diffMarkdown(baseId: string, candId: string, set: string, base: RunRecord[], cand: RunRecord[], generated: string): string {
  const pairs = pairRecords(base, cand);
  // Records carry `spend` / `age`, not the result's field names.
  const value = (r: RunRecord) => headline({ goal: r.goal, metric: r.metric, recommendedAnnualSpend: r.spend ?? undefined, solvedRetirementAge: r.age ?? undefined });
  const delta = (p: Pair) => value(p.cand) - value(p.base);
  // Ties: Max End within $1 (G1), Max Spending within G2's max($500, 0.25%), Earliest Retire the same age.
  const tieTol = (p: Pair) => (p.cand.goal === 'max-end-balance' ? 1 : p.cand.goal === 'max-sustainable-spending' ? Math.max(500, 0.0025 * (p.base.spend ?? 0)) : 0);
  const lines = [`# Scorecard diff — ${candId} vs ${baseId}, ${set} set`, '', `Generated ${generated}. ${pairs.length} paired runs.`, '', '## Win / tie / loss (goal headline)', '',
    '| goal | wins | ties | losses | median Δ | worst Δ |', '|---|---|---|---|---|---|'];
  for (const goal of ['max-end-balance', 'max-sustainable-spending', 'min-retirement-age'] as const) {
    const ps = pairs.filter((p) => p.cand.goal === goal && !p.base.error && !p.cand.error);
    if (!ps.length) continue;
    const ds = ps.map(delta);
    const w = ps.filter((p) => delta(p) > tieTol(p)).length, l = ps.filter((p) => delta(p) < -tieTol(p)).length;
    const fmt = (d: number) => (goal === 'min-retirement-age' ? `${-d} yr` : k(d));
    lines.push(`| ${goal} | ${w} | ${ps.length - w - l} | ${l} | ${fmt(stats.median(ds))} | ${fmt(Math.min(...ds))} |`);
  }
  const losses = pairs.filter((p) => !p.base.error && !p.cand.error && delta(p) < -tieTol(p)).sort((a, b) => delta(a) - delta(b));
  lines.push('', '## Losses (triage each in redesign-plan §0.5)', '');
  if (!losses.length) lines.push('None.');
  else {
    lines.push('| run | base | candidate | Δ | candidate gap | base gap |', '|---|---|---|---|---|---|');
    for (const p of losses) lines.push(`| ${p.runId} | ${headlineText(p.base)} | ${headlineText(p.cand)} | ${p.cand.goal === 'min-retirement-age' ? `${-delta(p)} yr` : k(delta(p))} | ${k(p.cand.verify?.gap)} | ${k(p.base.verify?.gap)} |`);
  }
  const errs = pairs.filter((p) => p.cand.error);
  if (errs.length) lines.push('', '## Candidate errors', '', ...errs.map((p) => `- ${p.runId}: ${p.cand.error}`));
  const bs = pairs.map((p) => p.base.seconds), cs = pairs.map((p) => p.cand.seconds);
  lines.push('', '## Runtime (Node)', '', '| | median | p95 | max | total |', '|---|---|---|---|---|',
    ...[[baseId, bs], [candId, cs]].map(([id, xs]) => {
      const s = xs as number[];
      return `| ${id} | ${stats.median(s).toFixed(1)}s | ${stats.quantile(s, 0.95).toFixed(1)}s | ${Math.max(...s).toFixed(1)}s | ${s.reduce((a, b) => a + b, 0).toFixed(0)}s |`;
    }),
    '', '## Gates (candidate)', '', ...gateTable(allGates(cand, pairs)), '');
  return lines.join('\n');
}

// ─── HTML ────────────────────────────────────────────────────────────────────

const COLORS = ['#2563eb', '#dc2626', '#059669', '#9333ea'];

/** Ordinary income levers per age (pre-tax draw + conversion, today's $) as an inline SVG. */
function leverChart(series: Array<{ label: string; years: YearRow[] }>): string {
  const all = series.flatMap((s) => s.years);
  if (!all.length) return '';
  const ages = all.map((y) => y.age);
  const [a0, a1] = [Math.min(...ages), Math.max(...ages)];
  const ymax = Math.max(1, ...all.map((y) => y.wdTrd + y.conv));
  const W = 720, H = 180, P = 32;
  const x = (age: number) => P + ((age - a0) / Math.max(1, a1 - a0)) * (W - 2 * P);
  const y = (v: number) => H - P + 8 - (v / ymax) * (H - 2 * P);
  const lines = series.map((s, i) => {
    const pts = s.years.map((r) => `${x(r.age).toFixed(1)},${y(r.wdTrd + r.conv).toFixed(1)}`).join(' ');
    return `<polyline fill="none" stroke="${COLORS[i % COLORS.length]}" stroke-width="2" points="${pts}"/>`;
  }).join('');
  const legend = series.map((s, i) => `<tspan fill="${COLORS[i % COLORS.length]}" dx="12">■ ${esc(s.label)}</tspan>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px"><line x1="${P}" y1="${y(0)}" x2="${W - P}" y2="${y(0)}" stroke="#bbb"/>` +
    `<text x="${P}" y="14" font-size="11">pre-tax draw + conversion (today's $), max ${k(ymax)}${legend}</text>` +
    `<text x="${P}" y="${H - 4}" font-size="10">age ${a0}</text><text x="${W - P - 40}" y="${H - 4}" font-size="10">age ${a1}</text>${lines}</svg>`;
}

function yearTable(series: Array<{ label: string; years: YearRow[] }>): string {
  const ages = [...new Set(series.flatMap((s) => s.years.map((y) => y.age)))].sort((a, b) => a - b);
  const pct = (v: number | null) => (v == null ? '' : `${(v * 100).toFixed(0)}%`);
  const head = series.map((s) => `<th colspan="6">${esc(s.label)}</th>`).join('');
  const sub = series.map(() => '<th>pre-tax</th><th>Roth</th><th>taxable</th><th>conv</th><th>tax</th><th>rate ↑/↓</th>').join('');
  const body = ages.map((age) => {
    const cells = series.map((s) => {
      const r = s.years.find((y) => y.age === age);
      if (!r) return '<td colspan="6"></td>';
      const tax = r.fedTax + r.stateTax + r.irmaa + r.aca;
      return `<td>${k(r.wdTrd)}</td><td>${k(r.wdRth)}</td><td>${k(r.wdTax)}</td><td>${k(r.conv)}</td><td>${k(tax)}</td><td>${pct(r.up)}/${pct(r.down)}</td>`;
    }).join('');
    return `<tr><td>${age}</td>${cells}</tr>`;
  }).join('');
  return `<details><summary>Per-year schedule</summary><table><tr><th rowspan="2">age</th>${head}</tr><tr>${sub}</tr>${body}</table></details>`;
}

export function htmlReport(set: string, byEngine: Record<string, RunRecord[]>, generated: string): string {
  const engines = Object.keys(byEngine);
  const runIds = [...new Set(engines.flatMap((e) => byEngine[e].map((r) => r.runId)))].sort();
  const sections = runIds.map((id) => {
    const recs = engines.map((e) => ({ e, r: byEngine[e].find((x) => x.runId === id) })).filter((x) => x.r) as Array<{ e: string; r: RunRecord }>;
    const head = recs.map(({ e, r }) =>
      `<td><b>${esc(e)}</b>: ${esc(headlineText(r))} · end ${k(r.endValue)} · gap ${k(r.verify?.gap)} · floor−metric ${k(r.verify?.floorMargin)} · ${r.seconds.toFixed(1)}s` +
      `${r.contractFailures.length ? ` · <span class="bad">${esc(r.contractFailures.join(', '))}</span>` : ''}</td>`).join('');
    const series = recs.map(({ e, r }) => ({ label: e, years: r.years }));
    return `<section id="${esc(id)}"><h2>${esc(id)}</h2><p class="tags">${esc(recs[0].r.tags.join(' · '))}</p><table class="head"><tr>${head}</tr></table>${leverChart(series)}${yearTable(series)}</section>`;
  }).join('\n');
  const toc = runIds.map((id) => `<a href="#${esc(id)}">${esc(id)}</a>`).join(' · ');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Scorecard — ${esc(set)}</title><style>
body{font:13px/1.4 system-ui,sans-serif;margin:24px;color:#111}h2{font-size:15px;margin:28px 0 4px}.tags{color:#666;margin:0 0 6px}
table{border-collapse:collapse}td,th{padding:2px 6px;border-bottom:1px solid #eee;text-align:right}table.head td{text-align:left;padding-right:24px}
.bad{color:#dc2626;font-weight:600}nav{font-size:12px;line-height:1.8}</style></head><body>
<h1>Scorecard — ${esc(set)} set (${esc(engines.join(' vs '))})</h1><p>Generated ${esc(generated)}.</p><nav>${toc}</nav>${sections}</body></html>`;
}
