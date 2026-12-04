import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { householdPlanThroughAgeA } from '../planInputKey';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { planP_tightPlan } from '../__golden/plans';
import { zeroReturnSingle } from '../__golden/zeroReturnSingle';
import { fullScenarios, type Run } from './scenarios';
import { resultFromPolicy } from './resultFromPolicy';
import { backfillPolicy, contractFailures, headline, policyDistance, recordKey, scoreRun } from './metrics';
import type { ScorecardEngine } from './engines';

/** Metric definitions (fast tier). A fake engine that returns a fixed constant-split policy stands
 *  in for the optimizer, so every check runs on projections only. */

beforeAll(pinDate);
afterAll(unpinDate);

const constant = (plan: Plan, w: Omit<BlendWindow, 'fromAge' | 'toAge'>): BlendWindow[] => {
  const out: BlendWindow[] = [];
  for (let age = plan.personA.retirementAge; age <= householdPlanThroughAgeA(plan); age++) out.push({ fromAge: age, toAge: age, ...w });
  return out;
};

const scenario = (id: string) => fullScenarios().find((s) => s.id === id)!;

/** 60% pre-tax / 40% taxable, $10K conversions when the plan lets the optimizer own them. */
const fakeEngine: ScorecardEngine = {
  id: 'fake',
  optimize: (plan, goal) => resultFromPolicy(plan, constant(plan, {
    pctTaxable: 0.4, pctTraditional: 0.6, pctRoth: 0, convAmt: (plan.conversion.optimize ?? true) ? 10000 : undefined,
  }), goal),
};

describe('policyDistance', () => {
  it('is 0 for the same result and grows with pre-tax and conversion differences', () => {
    const plan = scenario('F-owned').plan();
    const a = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 0 }), 'max-end-balance');
    const b = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 0.5, pctRoth: 0.5, convAmt: 25000 }), 'max-end-balance');
    expect(policyDistance(plan, a, plan, a)).toBe(0);
    expect(policyDistance(plan, a, plan, b)).toBeCloseTo(0.5 + 0.5, 6);
  });
});

describe('contractFailures', () => {
  it('passes a consistent result', () => {
    const plan = scenario('F-owned').plan();
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 20000 }), 'max-end-balance');
    expect(contractFailures(plan, r)).toEqual([]);
  });

  it('flags a conversion written into a mode-owned plan', () => {
    const plan = scenario('F').plan();
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 20000 }), 'max-end-balance');
    expect(contractFailures(plan, r)).toContain('mode-owned-conversion-written');
  });

  it('flags a metric that does not match the projection', () => {
    const plan = scenario('F-owned').plan();
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 0 }), 'max-end-balance');
    expect(contractFailures(plan, { ...r, metric: r.metric + 50 })).toContain('metric≠score(projection)');
  });

  it('flags pre-59 pre-tax draws for Earliest Retire', () => {
    const plan = zeroReturnSingle(58);
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 0 }), 'min-retirement-age', { solvedRetirementAge: 58 });
    expect(contractFailures(plan, r)).toContain('pre-59-pre-tax');
  });

  it('flags early draws for every goal unless the plan allows them (P7.0)', () => {
    const plan = zeroReturnSingle(58);
    const allPreTax = constant(plan, { pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 0 });
    for (const goal of ['max-end-balance', 'max-sustainable-spending'] as const) {
      const r = resultFromPolicy(plan, allPreTax, goal);
      expect(r.projection.rows.some((x) => x.earlyWdPenalty > 0)).toBe(true);
      expect(contractFailures(plan, r)).toContain('pre-59-pre-tax');
      const allow: Plan = { ...plan, allowEarlyWithdrawals: true };
      expect(contractFailures(allow, resultFromPolicy(allow, allPreTax, goal))).not.toContain('pre-59-pre-tax');
    }
    // Taxable first draws nothing early: clean.
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 0 }), 'max-end-balance');
    if (!r.projection.rows.some((x) => x.earlyWdPreTax > 1)) expect(contractFailures(plan, r)).not.toContain('pre-59-pre-tax');
  });

  it('flags a Max Spending result that misses its legacy target', () => {
    const plan: Plan = { ...planP_tightPlan(), assumptions: { ...planP_tightPlan().assumptions, legacyTargetTaxAdjReal: 1e9 } };
    const spend = plan.expenseStreams.reduce((s, e) => s + e.annualAmount, 0);
    const r = resultFromPolicy(plan, constant(plan, { pctTaxable: 1, pctTraditional: 0, pctRoth: 0 }), 'max-sustainable-spending', { recommendedAnnualSpend: spend });
    expect(contractFailures(plan, r)).toContain('legacy-missed');
  });
});

describe('headline', () => {
  it('is higher-is-better for every goal', () => {
    expect(headline({ goal: 'max-end-balance', metric: 5 })).toBe(5);
    expect(headline({ goal: 'max-sustainable-spending', metric: 5, recommendedAnnualSpend: 70000 })).toBe(70000);
    expect(headline({ goal: 'min-retirement-age', metric: 5, solvedRetirementAge: 58 })).toBe(-58);
  });
});

describe('scoreRun', () => {
  const run: Run = { scenario: scenario('F-owned'), goal: 'max-end-balance' };

  it('records outcome, verifier, stability, determinism, idempotence, contracts and schedule', () => {
    const rec = scoreRun(run, fakeEngine, {
      verify: { perturbations: 0, auditBudget: 800, boundary: false },
      determinism: true, idempotence: true,
    });
    expect(rec.error).toBeNull();
    expect(rec.key).toBeNull(); // the fake engine has no codeHash, so it is never cached
    expect(rec.verify!.gap).toBeGreaterThan(0);
    expect(Object.keys(rec.stability!)).toEqual(['spend×0.995', 'spend×1.005', 'ret−0.25pt', 'ret+0.25pt']);
    expect(rec.stability!['spend×0.995'].dist).toBe(0); // same constant policy at every nudge
    expect(rec.stability!['spend×0.995'].dMetric).toBeGreaterThan(0); // spending less leaves more
    expect(rec.deterministic).toBe(true);
    expect(rec.idempotent).toBe(true);
    expect(rec.contractFailures).toEqual([]);
    expect(rec.conversionYears).toBeGreaterThan(0);
    expect(rec.years[0].age).toBe(run.scenario.plan().personA.retirementAge);
    expect(rec.years.some((y) => y.up != null)).toBe(true);
  });

  it('turns an engine exception into an error record', () => {
    const boom: ScorecardEngine = { id: 'boom', optimize: () => { throw new Error('nope'); } };
    const rec = scoreRun(run, boom, { verify: false, stability: false });
    expect(rec.error).toContain('nope');
    expect(rec.contractFailures).toEqual(['threw']);
  });

  it('keys cacheable engines by code, plan and goal', () => {
    const e: ScorecardEngine = { ...fakeEngine, codeHash: () => 'abc' };
    const plan = run.scenario.plan();
    expect(recordKey(e, plan, 'max-end-balance')).toBe(recordKey(e, plan, 'max-end-balance'));
    expect(recordKey(e, plan, 'max-end-balance')).not.toBe(recordKey(e, plan, 'max-sustainable-spending'));
    expect(recordKey({ ...e, codeHash: () => 'abd' }, plan, 'max-end-balance')).not.toBe(recordKey(e, plan, 'max-end-balance'));
  });
});

describe('policy windows on records', () => {
  const run: Run = { scenario: scenario('F-owned'), goal: 'max-end-balance' };
  const scored = scoreRun(run, fakeEngine, { verify: false, stability: false });

  it('a scored record carries the shipped windows, which re-project to its end value', () => {
    expect(scored.policy).toBeDefined();
    const again = fakeEngine.optimize(run.scenario.plan(), run.goal);
    expect(scored.policy).toEqual(again.policy.windows);
  });

  it('backfill attaches the windows when the re-run matches the stored policy hash, and marks a mismatch', () => {
    const { policy: _p, baselinePolicy: _b, ...old } = scored;
    void _p; void _b;
    expect(backfillPolicy(old, run, fakeEngine).policy).toEqual(scored.policy);
    const other = backfillPolicy({ ...old, policyHash: 'stale' }, run, fakeEngine);
    expect(other.policy).toBeUndefined();
    expect(other.policyBackfill).toBe('hash-mismatch');
    expect(backfillPolicy(scored, run, { ...fakeEngine, optimize: () => { throw new Error('re-ran'); } })).toBe(scored);
  });
});
