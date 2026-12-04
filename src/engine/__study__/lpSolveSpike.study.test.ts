/**
 * Solve-time spike (P2.3 → P2.4): warm start (B) and trust region (C) vs the full MILP.
 * Writes docs/optimizer-confidence/phase2-solve-spike.md. Research output, no assertions.
 *   pnpm test:heavy src/engine/__study__/lpSolveSpike.study.test.ts
 *
 * Reference for every run: the crude policy (75% pre-tax / 25% Roth, no conversions), evaluated in
 * fixed-decision mode; its full column assignment is the warm start and the first region centre.
 * NIIT / senior bonus / ACA stay frozen from that reference, so scores are model scores, not
 * engine scores: the spike compares solvers on one model, not proposals.
 */
import { writeFileSync } from 'node:fs';
import { afterAll, it } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { LP_REFERENCE_POLICIES, lpFidelityPlans, lpGoldenPlans } from '../__golden/lpFidelityCases';
import { runProjection } from '../projection';
import { loadHighs, setHighsLoader, solveLp, type Highs, type LpSolveResult } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';
import { extractConstants, type PlanConstants } from '../optimizer2/propose/lp/constants';
import { buildModel, modelScore } from '../optimizer2/propose/lp/model';
import { applyTrustRegion, edgeHits } from '../optimizer2/propose/lp/trustRegion';

pinDate();
afterAll(unpinDate);

const OUT = 'docs/optimizer-confidence/phase2-solve-spike.md';
const LIMIT = 5;
const BASE_LIMIT = 30;
const GAP = 1e-4;
const MAX_PASSES = 4;

interface Run { score: number; seconds: number; status: string; gap: number | null; bound: number | null; binaries: number; passes?: number; edge?: number }

function full(highs: Highs, c: PlanConstants, limit: number, start?: ReadonlyMap<string, number>): Run {
  const { lp } = buildModel(c);
  const r = solveLp(highs, lp.toLpText(), { timeLimitSec: limit, mipRelGap: GAP, start });
  return pack(c, lp, r);
}

function pack(c: PlanConstants, lp: ReturnType<typeof buildModel>['lp'], r: LpSolveResult, extra: Partial<Run> = {}): Run {
  const score = r.values.size ? modelScore(c, (n) => lp.value(r.values, n)) : NaN;
  return { score, seconds: r.seconds, status: r.status, gap: r.mipGap, bound: r.bound === null ? null : r.bound * lp.scale, binaries: lp.numBinaries, ...extra };
}

function region(highs: Highs, c: PlanConstants, startVals: ReadonlyMap<string, number>, width: number): Run {
  let centre = startVals;
  let total = 0, best: Run | null = null, passes = 0, edge = 0;
  for (let p = 0; p < MAX_PASSES; p++) {
    const { lp } = buildModel(c);
    const cv = (n: string) => centre.get(n) ?? 0;
    applyTrustRegion(lp, cv, width);
    const r = solveLp(highs, lp.toLpText(), { timeLimitSec: LIMIT, mipRelGap: GAP, start: centre });
    total += r.seconds;
    passes++;
    if (!r.values.size) break;
    const run = pack(c, lp, r);
    edge = edgeHits(lp, cv, (n) => r.values.get(n) ?? 0, width);
    const improved = !best || run.score > best.score + 1;
    if (improved) best = run;
    centre = r.values;
    if (edge === 0 || !improved) break;
  }
  return { ...(best ?? { score: NaN, status: 'none', gap: null, bound: null, binaries: 0 }), seconds: total, passes, edge } as Run;
}

const f0 = (n: number) => (Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '—');
const pct = (a: number, b: number) => (Number.isFinite(a) && Number.isFinite(b) && b !== 0 ? (((b - a) / Math.abs(b)) * 100).toFixed(3) + '%' : '—');

it('writes the solve-time spike report', async () => {
  setHighsLoader(nodeHighsLoader);
  const highs = await loadHighs();
  const all = { ...lpFidelityPlans(), ...lpGoldenPlans() };
  const names = Object.keys(all).filter((k) => !['L', 'M', 'P'].includes(k)); // those run out under every policy
  const rows: string[] = [];
  const sums = { cold: [] as number[], warm: [] as number[], tr1: [] as number[], tr2: [] as number[] };
  const under = { cold: 0, warm: 0, tr1: 0, tr2: 0 };
  for (const pn of names) {
    const plan = all[pn as keyof typeof all];
    const policy = LP_REFERENCE_POLICIES.crude(plan.personA.retirementAge);
    const proj = runProjection(plan, { policy });
    const c = extractConstants(plan, proj);
    const ref = buildModel(c, { fixDecisions: true });
    const refSol = solveLp(highs, ref.lp.toLpText(), { mipRelGap: 0 });
    const start = refSol.values;
    const refScore = modelScore(c, (n) => ref.lp.value(start, n));

    const base = full(highs, c, BASE_LIMIT, start);
    const cold = full(highs, c, LIMIT);
    const warm = full(highs, c, LIMIT, start);
    const tr1 = region(highs, c, start, 1);
    const tr2 = region(highs, c, start, 2);
    const best = Math.max(base.score, cold.score, warm.score, tr1.score, tr2.score);
    for (const [k, r] of [['cold', cold], ['warm', warm], ['tr1', tr1], ['tr2', tr2]] as const) {
      sums[k].push(r.seconds);
      if (r.seconds <= LIMIT + 0.05 && Number.isFinite(r.score)) under[k] += 1;
    }
    const cell = (r: Run) => `${r.seconds.toFixed(1)}s · ${pct(r.score, best)}${r.passes ? ` · ${r.passes}p${r.edge ? `/${r.edge}e` : ''}` : ''}`;
    rows.push(`| ${pn} | ${base.binaries} | ${f0(refScore)} | ${f0(best)} | ${f0(base.bound ?? NaN)} (${pct(best, base.bound ?? NaN)}) | ${base.seconds.toFixed(1)}s ${base.status} | ${cell(cold)} | ${cell(warm)} | ${cell(tr1)} | ${cell(tr2)} |`);
  }
  const med = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)].toFixed(1);
  const max = (xs: number[]) => Math.max(...xs).toFixed(1);
  writeFileSync(OUT, [
    '# LP solve-time spike — warm start and trust region (P2.3 → P2.4)',
    '',
    `Generated by \`src/engine/__study__/lpSolveSpike.study.test.ts\` (Node, single thread, date pinned 2026-06-15). Model: P2.3`,
    '(NIIT, senior bonus, ACA frozen from the reference). Reference policy: crude (75% pre-tax / 25% Roth, no conversions).',
    `MIP gap ${GAP}; per-solve limit ${LIMIT} s; trust-region runs re-centre on each answer for up to ${MAX_PASSES} passes while it improves`,
    'and sits on the region edge (time is the total over passes). Cells: time · shortfall vs the best score any run found',
    '(0.000% = found the best) · passes/edge hits. "Bound": the 30 s full run\'s MIP dual bound and how far the best score is below it.',
    '',
    `Runs within ${LIMIT} s: cold ${under.cold}/${names.length}, warm ${under.warm}/${names.length}, region w=1 ${under.tr1}/${names.length}, region w=2 ${under.tr2}/${names.length}.`,
    `Median / max seconds: cold ${med(sums.cold)} / ${max(sums.cold)}, warm ${med(sums.warm)} / ${max(sums.warm)}, w=1 ${med(sums.tr1)} / ${max(sums.tr1)}, w=2 ${med(sums.tr2)} / ${max(sums.tr2)}.`,
    '',
    '| Plan | Binaries | Reference score | Best score | Bound (best below it) | Full + warm, 30 s | Full cold, 5 s | Full + warm, 5 s | Region w=1 | Region w=2 |',
    '|---|---|---|---|---|---|---|---|---|---|',
    ...rows,
    '',
  ].join('\n'));
}, 3_600_000);
