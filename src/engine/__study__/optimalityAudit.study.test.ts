/**
 * Optimality-audit baseline study — research output, not a regression check.
 *
 * For each fixture plan it runs the optimizer with the app's settings (Nelder-Mead + thorough),
 * audits the shipped result, and measures how much the result depends on where the search lands:
 *
 *   gap         — money the audit recovers from the shipped policy (lower bound on suboptimality)
 *   floor       — best constant-split, no-conversion policy (45 projections). If it beats the
 *                 optimizer, the search lost to a policy a user could set by hand.
 *   multi-start — for Earliest Retire / Max Spending, the max-end-balance optimizer (multi-start +
 *                 competitors) re-run on the solved plan. The outer goals refine their answer with
 *                 a single warm-started inner search, so this measures what that shortcut costs.
 *   stability   — the same plan with spending ×0.995 and ×1.005. A smooth optimizer moves its
 *                 metric by a small, consistent amount and keeps a similar gap; a landing-dependent
 *                 one shows gaps that jump and policies that change shape.
 *
 * Writes docs/optimizer-confidence/audit-baseline.md. Run deliberately:
 *   pnpm test:heavy src/engine/__study__/optimalityAudit.study.test.ts
 */
import { afterAll, beforeAll, describe, it } from 'vitest';
import fs from 'node:fs';
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import type { UserGoal } from '../recommender';
import { REC_GOALS } from '../recommender';
import { optimizeStrategy, type OptimizeResult } from '../optimizer';
import { runProjection } from '../projection';
import { applyResultToPlan } from '../applyOptimizerResult';
import { householdPlanThroughAgeA } from '../planInputKey';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { auditOptimizeResult, expandPerYear, type AuditResult } from '../audit/optimalityAudit';
import { zeroReturnSingle } from '../__golden/zeroReturnSingle';
import * as G from '../__golden/plans';

const OPTS = { useNelderMead: true, thorough: true } as const;
const OUT = 'docs/optimizer-confidence/audit-baseline.md';

const cases: Array<[string, () => Plan, UserGoal]> = [
  ['A simple couple', G.planA_simple, 'max-end-balance'],
  ['B large-trad single', G.planB_largeTradSingle, 'max-end-balance'],
  ['C bracket-fill conv', G.planC_bracketFillConv, 'max-end-balance'],
  ['D single FIRE', G.planD_singleFIRE, 'max-end-balance'],
  ['E all-Roth couple', G.planE_allRothCouple, 'max-end-balance'],
  ['F all-trad couple', G.planF_allTradCouple, 'max-end-balance'],
  ['G CA couple ACA', G.planG_californiaCouple, 'max-end-balance'],
  ['H survivor mid-plan', G.planH_survivorMidPlan, 'max-end-balance'],
  ['I multi-stream income', G.planI_multiStreamIncome, 'max-end-balance'],
  ['J B zero balance', G.planJ_personBZeroBalance, 'max-end-balance'],
  ['K wide age gap', G.planK_wideAgeGap, 'max-end-balance'],
  ['L survivor A RMD', G.planL_survivorARMD, 'max-end-balance'],
  ['M survivor B RMD', G.planM_survivorBRMD, 'max-end-balance'],
  ['N short-lived A', G.planN_shortLivedA, 'max-end-balance'],
  ['O large pension', G.planO_largePension, 'max-end-balance'],
  ['P tight plan', G.planP_tightPlan, 'max-end-balance'],
  ['Q QCD giver', G.planQ_qcdGiver, 'max-end-balance'],
  ['R HSA early retiree', G.planR_hsaEarlyRetiree, 'max-end-balance'],
  ['S TIPS ladder', G.planS_tipsLadder, 'max-end-balance'],
  ['Z zero-return single @58', () => zeroReturnSingle(58), 'max-end-balance'],
  ['Z zero-return single (Earliest Retire)', () => zeroReturnSingle(65), 'min-retirement-age'],
  ['P tight plan (Max Spending)', G.planP_tightPlan, 'max-sustainable-spending'],
  ['D single FIRE (Max Spending)', G.planD_singleFIRE, 'max-sustainable-spending'],
];

const score = REC_GOALS['max-end'].score;
const scaleSpend = (p: Plan, s: number): Plan => ({ ...p, expenseStreams: p.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * s })) });

/** Best constant split with no conversions, on the plan the result was scored against. */
function constantFloor(applied: Plan): number {
  const retireAge = applied.personA.retirementAge;
  const planToAge = householdPlanThroughAgeA(applied);
  const owns = (applied.customPolicy?.windows ?? []).some((w) => w.convAmt != null);
  const steps = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
  let best = -Infinity;
  for (const a of steps) for (const b of steps) {
    if (a + b > 1 + 1e-9) continue;
    const windows: BlendWindow[] = [];
    for (let age = retireAge; age <= planToAge; age++) {
      windows.push({ fromAge: age, toAge: age, pctTaxable: a, pctTraditional: b, pctRoth: Math.max(0, 1 - a - b), convAmt: owns ? 0 : undefined });
    }
    const p = runProjection(applied, { policy: { windows, source: 'optimizer' } });
    if (!p.ranOut) best = Math.max(best, score(p));
  }
  return best;
}

/** Mean per-year distance between two shipped policies: |Δ pre-tax share| + |Δ conversion| / $50K. */
function policyDistance(pa: Plan, ra: OptimizeResult, pb: Plan, rb: OptimizeResult): number {
  const a = applyResultToPlan(pa, ra), b = applyResultToPlan(pb, rb);
  const from = Math.max(a.personA.retirementAge, b.personA.retirementAge);
  const to = Math.min(householdPlanThroughAgeA(a), householdPlanThroughAgeA(b));
  if (to < from) return NaN;
  const wa = expandPerYear(a.customPolicy!, a.personA.retirementAge, householdPlanThroughAgeA(a));
  const wb = expandPerYear(b.customPolicy!, b.personA.retirementAge, householdPlanThroughAgeA(b));
  let d = 0;
  for (let age = from; age <= to; age++) {
    const x = wa[age - a.personA.retirementAge], y = wb[age - b.personA.retirementAge];
    d += Math.abs(x.pctTraditional - y.pctTraditional) + Math.abs((x.convAmt ?? 0) - (y.convAmt ?? 0)) / 50000;
  }
  return d / (to - from + 1);
}

interface Row {
  name: string; goal: UserGoal; metric: number; gap: number; gapPct: number; audited: number;
  floor: number; inv: number; invAfter: number; gainByKind: AuditResult['gainByKind'];
  gapLo: number; gapHi: number; dMetricLo: number; dMetricHi: number; distLo: number; distHi: number;
  multiStart: number; secs: number; evals: number;
}
const rows: Row[] = [];

beforeAll(pinDate);
afterAll(() => {
  unpinDate();
  const k = (n: number) => (Number.isFinite(n) ? `$${(n / 1000).toFixed(1)}K` : '—');
  const pct = (n: number) => `${n.toFixed(3)}%`;
  const lines = [
    '# Optimality audit — baseline',
    '',
    `Generated by \`src/engine/__study__/optimalityAudit.study.test.ts\` (optimizer: Nelder-Mead + thorough, the app's settings). Date pinned to 2026-06-15.`,
    '',
    '- **gap**: money the audit recovers from the shipped policy (today\'s $). A lower bound on suboptimality.',
    '- **floor**: best constant-split, no-conversion policy. **floor − metric > 0** means a hand-set policy beats the optimizer.',
    '- **multi-start − metric**: Earliest Retire / Max Spending only — the max-end-balance optimizer re-run on the solved plan (it may draw pre-tax before 59, which Earliest Retire forbids).',
    '- **inv → after**: years whose last dollar is taxed > 1 pt above another year\'s next dollar, before and after the audit.',
    '- **gap @ ×0.995 / ×1.005**: the same audit with spending scaled. **Δmetric** is the optimizer\'s metric change. **dist** is the mean per-year policy change (|Δ pre-tax share| + |Δ conversion|/$50K).',
    '',
    '| plan | goal | metric | gap | gap % | audited | floor − metric | multi-start − metric | inv → after | anchor / shift / polish | gap @ ×0.995 | gap @ ×1.005 | Δmetric ×0.995 / ×1.005 | dist ×0.995 / ×1.005 | secs | evals |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.name} | ${r.goal} | ${k(r.metric)} | ${k(r.gap)} | ${pct(r.gapPct)} | ${k(r.audited)} | ${k(r.floor - r.metric)} | ${k(r.multiStart - r.metric)} | ${r.inv} → ${r.invAfter} | ${k(r.gainByKind.anchor)} / ${k(r.gainByKind.shift)} / ${k(r.gainByKind.polish)} | ${k(r.gapLo)} | ${k(r.gapHi)} | ${k(r.dMetricLo)} / ${k(r.dMetricHi)} | ${r.distLo.toFixed(3)} / ${r.distHi.toFixed(3)} | ${r.secs.toFixed(1)} | ${r.evals} |`),
    '',
  ];
  fs.mkdirSync('docs/optimizer-confidence', { recursive: true });
  fs.writeFileSync(OUT, lines.join('\n'));
  console.log(lines.join('\n'));
});

describe('optimality audit baseline', () => {
  it.each(cases)('%s', (name, mk, goal) => {
    const plan = mk();
    const t0 = performance.now();
    const res = optimizeStrategy(structuredClone(plan), goal, { ...OPTS });
    const secs = (performance.now() - t0) / 1000; // Date is pinned
    const audit = auditOptimizeResult(plan, res);
    const applied = applyResultToPlan(plan, res);
    const floor = constantFloor(applied);
    const multiStart = goal === 'max-end-balance'
      ? NaN
      : optimizeStrategy({ ...structuredClone(applied), customPolicy: undefined }, 'max-end-balance', { ...OPTS }).metric;

    const side = (s: number) => {
      const p = scaleSpend(plan, s);
      const r = optimizeStrategy(structuredClone(p), goal, { ...OPTS });
      return { gap: auditOptimizeResult(p, r).gap, dMetric: r.metric - res.metric, dist: policyDistance(plan, res, p, r) };
    };
    const lo = side(0.995), hi = side(1.005);

    rows.push({
      name, goal, metric: res.metric, gap: audit.gap, gapPct: audit.gapPct, audited: audit.auditedScore, floor,
      inv: audit.baseInversions.length, invAfter: audit.auditedInversions.length, gainByKind: audit.gainByKind,
      gapLo: lo.gap, gapHi: hi.gap, dMetricLo: lo.dMetric, dMetricHi: hi.dMetric, distLo: lo.dist, distHi: hi.dist,
      multiStart, secs, evals: res.evaluations,
    });
  }, 1_800_000);
});
