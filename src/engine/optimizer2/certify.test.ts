import { describe, expect, it } from 'vitest';
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection } from '../projection';
import { optimizerInput } from '../strategy/optimizerInput';
import { handPlan } from '../__golden/lpFidelityCases';
import { certify } from './certify';
import { improve } from './moves/improve';
import type { CandidateSummary, SolveResult } from './core/solve';
import { decisionYears } from './core/years';

/** P4.4 certificate on hand plans (fast tier). */

const plan: Plan = optimizerInput(handPlan({ age: 62, years: 25, ss: 24_000, taxable: 400_000, traditional: 1_200_000, roth: 200_000, spend: 60_000 }));
const { from, to } = decisionYears(plan);
const constant = (pctTaxable: number, pctTraditional: number, pctRoth: number): BlendWindow[] =>
  Array.from({ length: to - from + 1 }, (_, k) => ({ fromAge: from + k, toAge: from + k, pctTaxable, pctTraditional, pctRoth, convAmt: 0 }));
const project = (windows: BlendWindow[]) => runProjection(plan, { policy: { windows, source: 'optimizer' } });
const cand = (source: CandidateSummary['source'], score: number, extra: Partial<CandidateSummary> = {}): CandidateSummary =>
  ({ source, score, ranOut: false, valid: true, ...extra });

describe('certify', () => {
  // Roth first is a poor policy here; the same policy improved to convergence is the good one.
  const poor = constant(0, 0, 1);
  const good = improve(plan, { windows: poor, source: 'optimizer' }, { maxEvaluations: 20_000 });

  it('local gap: positive on a poor policy, 0 on a converged one', () => {
    const p = certify({ plan, windows: poor, proj: project(poor), candidates: [] });
    expect(p.certificate.gapBound).toBeGreaterThan(1_000);
    expect(good.converged).toBe(true);
    const g = certify({ plan, windows: good.windows, proj: good.proj, candidates: [] });
    expect(g.certificate.gapBound).toBe(0);
  });

  it('floor margin: a seed beats the poor policy, not the improved one', () => {
    expect(certify({ plan, windows: poor, proj: project(poor), candidates: [] }).certificate.floorMargin).toBeGreaterThan(0);
    expect(certify({ plan, windows: good.windows, proj: good.proj, candidates: [] }).certificate.floorMargin).toBeLessThanOrEqual(0);
  });

  it('seed spread: top three improved candidates that fund the plan and hold the lock', () => {
    const candidates = [
      cand('seed:split:0', 9e9), cand('improved:a', 100), cand('improved:b', 70), cand('improved:c', 40), cand('improved:d', 10),
      cand('improved:out', 500, { ranOut: true }), cand('improved:unlocked', 400, { valid: false }),
    ];
    expect(certify({ plan, windows: good.windows, proj: good.proj, candidates }).certificate.seedSpread).toBe(60);
    expect(certify({ plan, windows: good.windows, proj: good.proj, candidates: [cand('improved:a', 5)] }).certificate.seedSpread).toBe(0);
  });

  it('lpBound only when the LP ran with no frozen features; inversions counted', () => {
    const lp = (extra: Partial<SolveResult['lp']>): SolveResult['lp'] => ({ ran: true, seconds: 1, frozen: [], bound: 123, ...extra });
    const at = (l?: SolveResult['lp']) => certify({ plan, windows: good.windows, proj: good.proj, candidates: [], lp: l }).certificate;
    expect(at(lp({})).lpBound).toBe(123);
    expect(at(lp({ frozen: ['hsa'] })).lpBound).toBeUndefined();
    expect(at(lp({ ran: false })).lpBound).toBeUndefined();
    expect(at().lpBound).toBeUndefined();
    const c = at();
    expect(Number.isInteger(c.inversions) && c.inversions >= 0).toBe(true);
  });

  it('under the lock: a finite, non-negative gap (the moves hold the lock, moves.test.ts)', () => {
    const young = optimizerInput(handPlan({ age: 52, years: 35, ss: 20_000, taxable: 900_000, traditional: 800_000, roth: 300_000, spend: 50_000 }));
    const yr = decisionYears(young);
    const locked = Array.from({ length: yr.to - yr.from + 1 }, (_, k) => {
      const age = yr.from + k;
      return { fromAge: age, toAge: age, pctTaxable: age < 59 ? 1 : 0.2, pctTraditional: age < 59 ? 0 : 0.8, pctRoth: 0, convAmt: 0 };
    });
    const proj = runProjection(young, { policy: { windows: locked, source: 'optimizer' } });
    const c = certify({ plan: young, windows: locked, proj, lockAge: 59, candidates: [] }).certificate;
    expect(Number.isFinite(c.gapBound) && c.gapBound >= 0).toBe(true);
    expect(Number.isFinite(c.floorMargin)).toBe(true);
  });
});
