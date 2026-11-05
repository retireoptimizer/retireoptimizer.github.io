import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../../schemas/plan';
import { pinDate, unpinDate } from '../../__regression__/snapshotUtil';
import { fullScenarios } from '../scenarios';
import { optimizerInput } from '../../strategy/optimizerInput';
import { applyResultToPlan } from '../../applyOptimizerResult';
import { runProjection } from '../../projection';
import { contractFailures } from '../metrics';
import { candidate, crudeFeasible, crudeSolve, lockHolds, seeds } from './solve';
import { crudeOptimize, LOCK_AGE, SPEND_TOL } from './crude';

/** Crude engine (fast tier: projections only, small audit budgets). */

beforeAll(pinDate);
afterAll(unpinDate);

const B = { auditBudget: 300 };
const scenario = (id: string): Plan => fullScenarios().find((s) => s.id === id)!.plan();

describe('crudeSolve', () => {
  it('is never worse than its best seed', () => {
    const plan = optimizerInput(scenario('S-owned'));
    const s = crudeSolve(plan, B);
    for (const w of seeds(plan)) expect(s.best.score).toBeGreaterThanOrEqual(candidate(plan, w).score - 1e-6);
    expect(s.best.ranOut).toBe(false);
  });

  it('writes no conversion when a mode owns conversions', () => {
    const plan = optimizerInput(scenario('G'));
    expect(plan.conversion.optimize).toBe(false);
    const r = crudeOptimize(scenario('G'), 'max-end-balance', B);
    expect(r.policy.windows.every((w) => w.convAmt === undefined)).toBe(true);
    expect(contractFailures(scenario('G'), r)).toEqual([]);
  });

  it('seeds start pre-lock years with no pre-tax share', () => {
    const plan = optimizerInput(scenario('Z58'));
    for (const ws of seeds(plan, LOCK_AGE)) {
      for (const w of ws) if (w.fromAge < LOCK_AGE) expect(w.pctTraditional).toBe(0);
    }
  });

  it('crude+ adds seeds, so it never scores below crude at the same budget', () => {
    for (const id of ['S-owned', 'G']) {
      const plan = optimizerInput(scenario(id));
      expect(crudeSolve(plan, { ...B, plus: true }).best.score).toBeGreaterThanOrEqual(crudeSolve(plan, B).best.score - 1e-6);
    }
  });

  it('crude+ seeds respect the pre-tax lock', () => {
    const plan = optimizerInput(scenario('Z58'));
    const s = crudeSolve(plan, { ...B, plus: true, lockAge: LOCK_AGE });
    expect(s.best.windows.filter((w) => w.fromAge < LOCK_AGE).every((w) => w.pctTraditional === 0)).toBe(true);
  });

  it('is deterministic', () => {
    const a = crudeOptimize(scenario('S'), 'max-end-balance', B);
    const b = crudeOptimize(scenario('S'), 'max-end-balance', B);
    expect(b.metric).toBe(a.metric);
    expect(JSON.stringify(b.policy.windows)).toBe(JSON.stringify(a.policy.windows));
  });
});

describe('crudeOptimize outer goals', () => {
  it('Earliest Retire holds the pre-59 lock in every row', () => {
    const live = scenario('Z65');
    const r = crudeOptimize(live, 'min-retirement-age', B);
    expect(r.solvedRetirementAge).toBeLessThanOrEqual(65);
    expect(r.ranOut).toBe(false);
    expect(lockHolds(r.projection, LOCK_AGE)).toBe(true);
    expect(r.policy.windows.filter((w) => w.fromAge < LOCK_AGE).every((w) => w.pctTraditional === 0)).toBe(true);
    expect(contractFailures(live, r).filter((f) => f !== 'round-trip-conversion')).toEqual([]);
  });

  it('Max Spending returns a feasible spend and stops within one tolerance of the boundary', () => {
    const live = scenario('P');
    const r = crudeOptimize(live, 'max-sustainable-spending', B);
    const spend = r.recommendedAnnualSpend!;
    expect(spend).toBeGreaterThan(0);
    const applied = applyResultToPlan(live, r);
    expect(runProjection(applied).ranOut).toBe(false);
    expect(contractFailures(live, r).filter((f) => f !== 'round-trip-conversion')).toEqual([]);
    // Two tolerances above: the bisection's own probe, warm-started from the shipped policy, says no.
    const legacy = applied.assumptions.legacyTargetTaxAdjReal ?? 0;
    const up = (k: number): Plan => ({ ...optimizerInput(applied), expenseStreams: applied.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * k })) });
    const meets = (c: { ranOut: boolean; proj: { endTaxAdjustedReal: number } }) => !c.ranOut && c.proj.endTaxAdjustedReal >= legacy;
    expect(crudeFeasible(up((spend + 2 * SPEND_TOL(spend)) / spend), meets, B, r.perYearPolicy.windows).feasible).toBe(false);
  });
});
