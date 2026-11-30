import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../../schemas/plan';
import { pinDate, unpinDate } from '../../__regression__/snapshotUtil';
import { fullScenarios } from '../../__scorecard__/scenarios';
import { optimizerInput } from '../../strategy/optimizerInput';
import { earlyLockAge } from '../../earlyWithdrawal';
import { lockHolds, solve } from './solve';

/** The solve's start hook (G6, P5.9). Fast tier: no LP, small budgets. */

beforeAll(pinDate);
afterAll(unpinDate);

const plan = (id: string): Plan => optimizerInput(fullScenarios().find((s) => s.id === id)!.plan());
const allPreTax = [{ fromAge: 0, toAge: 130, pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 0 }];

describe('solve start', () => {
  it('replaces the seed set with the one start, fitted to the decision years', () => {
    const r = solve(plan('Z58'), { start: allPreTax, seedBudget: 300 });
    expect(r.candidates.map((c) => c.source)).toEqual(['seed:start', 'improved:start']);
    const seed = r.pool[0].windows;
    expect(seed.every((w) => w.fromAge === w.toAge && w.pctTraditional === 1)).toBe(true);
    expect(r.best.score).toBeGreaterThanOrEqual(r.pool[0].score);
  });

  it('applies the lock and the plan\'s conversion ownership', () => {
    const locked = solve(plan('Z58'), { start: allPreTax, seedBudget: 100, lockAge: 59 });
    expect(locked.pool[0].windows.filter((w) => w.fromAge < 59).every((w) => w.pctTraditional === 0)).toBe(true);
    const modeOwned = solve(plan('G'), { start: allPreTax, seedBudget: 100 });
    expect(modeOwned.pool[0].windows.every((w) => w.convAmt === undefined)).toBe(true);
  });
});

describe('solve under the pre-59½ option (P7.0)', () => {
  it('avoid: the best candidate draws nothing early; allow: no lock, a different policy that pays the penalty', () => {
    const p = plan('Z58');
    const lockAge = earlyLockAge(p);
    expect(lockAge).toBeDefined();
    const opts = { start: allPreTax, seedBudget: 400 };
    const avoid = solve(p, { ...opts, lockAge });
    expect(avoid.best.valid).toBe(true);
    expect(avoid.best.proj.rows.every((r) => r.earlyWdPenalty === 0)).toBe(true);
    expect(lockHolds(avoid.best.proj, lockAge)).toBe(true);
    const allow = solve({ ...p, allowEarlyWithdrawals: true }, opts);
    expect(earlyLockAge({ ...p, allowEarlyWithdrawals: true })).toBeUndefined();
    expect(allow.best.windows).not.toEqual(avoid.best.windows);
    expect(allow.best.proj.rows.some((r) => r.earlyWdPenalty > 0)).toBe(true);
  });

  it('lockHolds is the engine test: off without a lock age', () => {
    const r = solve(plan('Z58'), { start: allPreTax, seedBudget: 0 });
    const raw = r.pool[0].proj;
    expect(raw.rows.some((x) => x.earlyWdPreTax > 1)).toBe(true);
    expect(lockHolds(raw)).toBe(true);
    expect(lockHolds(raw, 59)).toBe(false);
  });
});
