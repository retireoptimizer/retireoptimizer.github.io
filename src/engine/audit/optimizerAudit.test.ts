import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { Plan } from '../../schemas/plan';
import type { UserGoal } from '../recommender';
import { optimizeCached } from '../__testutil__/optimizeCached';
import { engineTimeout, TEST_ENGINE } from '../__testutil__/testEngine';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { planD_singleFIRE, planF_allTradCouple, planG_californiaCouple, planP_tightPlan, planR_hsaEarlyRetiree } from '../__golden/plans';
import { auditOptimizeResult } from './optimalityAudit';
import { zeroReturnSingle } from '../__golden/zeroReturnSingle';

/** Optimality-gap ratchet (opt tier).
 *
 *  Audits the optimizer's shipped result on cheap fixtures and pins the gap the audit finds. A
 *  change may shrink a gap freely; growing one past the slack fails. After an intended optimizer
 *  improvement, re-record so the ratchet tightens:
 *  `UPDATE_AUDIT=1 npx vitest run --project opt src/engine/audit/optimizerAudit.test.ts`.
 *
 *  The gap is a lower bound on true suboptimality: money the audit's move families can recover
 *  inside the optimizer's own search space. */

/** v1 only (P5.3): on v2 the scorecard-core ratchet (`__scorecard__/coreRatchet.ts`) replaces this
 *  file. Deleted with v1 at Release N+1 (redesign-plan §10). */
const BASELINE_FILE = path.join(path.dirname(new URL(import.meta.url).pathname), 'optimizerAudit.baseline.json');
const UPDATE = process.env.UPDATE_AUDIT === '1';

interface Baseline { metric: number; gap: number; gapPct: number; moves: number; inversions: number }

const baseline: Record<string, Baseline> = !UPDATE && fs.existsSync(BASELINE_FILE) ? JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf8')) : {};
const produced: Record<string, Baseline> = {};

beforeAll(pinDate);
afterAll(() => {
  unpinDate();
  if (UPDATE) {
    const sorted = Object.fromEntries(Object.entries(produced).sort(([a], [b]) => a.localeCompare(b)));
    fs.writeFileSync(BASELINE_FILE, JSON.stringify(sorted, null, 1) + '\n');
  }
});

const cases: Array<[string, () => Plan, UserGoal]> = [
  ['planD max-end-balance', planD_singleFIRE, 'max-end-balance'],
  ['planF max-end-balance', planF_allTradCouple, 'max-end-balance'],
  ['planG max-end-balance', planG_californiaCouple, 'max-end-balance'],
  ['planP max-end-balance', planP_tightPlan, 'max-end-balance'],
  ['planR max-end-balance', planR_hsaEarlyRetiree, 'max-end-balance'],
  ['zeroReturnSingle@58 max-end-balance', () => zeroReturnSingle(58), 'max-end-balance'],
];

/** Allowed growth before the ratchet fails: 5% of the recorded gap, at least $100. */
const slack = (gap: number) => Math.max(100, 0.05 * gap);

describe.skipIf(TEST_ENGINE !== 'v1')('optimizer optimality-gap ratchet', () => {
  it.each(cases)('%s', (name, mk, goal) => {
    const plan = mk();
    const result = optimizeCached(plan, goal, { thorough: false });
    const audit = auditOptimizeResult(plan, result);

    // The audit scores exactly what the optimizer shipped.
    expect(Math.abs(audit.baseScore - result.metric)).toBeLessThan(1);
    expect(audit.gap).toBeGreaterThanOrEqual(0);

    const actual: Baseline = {
      metric: Math.round(result.metric),
      gap: Math.round(audit.gap),
      gapPct: Math.round(audit.gapPct * 1000) / 1000,
      moves: audit.moves.length,
      inversions: audit.baseInversions.length,
    };
    produced[name] = actual;
    if (UPDATE) return;

    const pinned = baseline[name];
    expect(pinned, `no baseline for "${name}"; record with UPDATE_AUDIT=1`).toBeDefined();
    expect(actual.gap, `optimality gap grew for "${name}" (pinned $${pinned.gap})`).toBeLessThanOrEqual(pinned.gap + slack(pinned.gap));
  }, engineTimeout(120_000));
});
