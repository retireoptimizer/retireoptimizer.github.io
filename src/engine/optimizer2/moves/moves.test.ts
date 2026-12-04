import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../../schemas/plan';
import { pinDate, unpinDate } from '../../__regression__/snapshotUtil';
import { fullScenarios } from '../../__scorecard__/scenarios';
import { optimizerInput } from '../../strategy/optimizerInput';
import { runProjection } from '../../projection';
import { auditPolicy, effectiveMarginalRates } from '../../audit/optimalityAudit';
import { decisionYears, expandPerYear } from '../core/years';
import { seeds } from '../propose/seeds';
import { measureRates } from '../rates';
import { improve } from './improve';
import { roundTripVolume, Search } from './search';
import { shiftRetirementAge } from '../../retirementAgeShift';

/** Lifted moves and rates (P3.2). Fast tier: projections only, small budgets. */

beforeAll(pinDate);
afterAll(unpinDate);

const plan = (id: string): Plan => optimizerInput(fullScenarios().find((s) => s.id === id)!.plan());
const seed = (p: Plan, id: string) => ({ windows: seeds(p).find((s) => s.id === id)!.windows, source: 'optimizer' as const });

describe('improve', () => {
  it('reproduces the audit where the decision years start at Person A\'s retirement', () => {
    const p = plan('Z58');
    expect(decisionYears(p).from).toBe(p.personA.retirementAge);
    const pol = seed(p, 'taxable');
    const a = auditPolicy(p, pol, { maxEvaluations: 50_000 });
    const b = improve(p, pol, { families: ['anchor', 'shift', 'polish'], maxEvaluations: 50_000 });
    expect(a.converged && b.converged).toBe(true);
    expect(b.score).toBe(a.auditedScore);
    expect(b.windows).toEqual(a.policy.windows);
    expect(b.moves.map((m) => m.description)).toEqual(a.moves.map((m) => m.description));
    // Same moves as the audit, but the final round's repeats are memo hits, not projections.
    expect(b.projections).toBeLessThan(0.95 * b.evaluations);
  });

  it('covers the years where only Person B is retired', () => {
    const p = plan('K-owned');
    const { from, to } = decisionYears(p);
    expect(from).toBeLessThan(p.personA.retirementAge);
    const r = improve(p, seed(p, 'taxable'), { maxEvaluations: 400 });
    expect(r.windows.map((w) => w.fromAge)).toEqual(Array.from({ length: to - from + 1 }, (_, i) => from + i));
    expect(r.moves.some((m) => m.ages.some((a) => a < p.personA.retirementAge))).toBe(true);
  });

  it('adopts only strict gains, never scores below its input, and is deterministic', () => {
    const p = plan('S-owned');
    const pol = seed(p, 'pretax');
    const r = improve(p, pol, { maxEvaluations: 400 });
    expect(r.score).toBeGreaterThan(r.baseScore);
    expect(r.moves.every((m) => m.gain > 1)).toBe(true);
    expect(r.evaluations).toBeLessThanOrEqual(400);
    expect(runProjection(p, { policy: { windows: r.windows, source: 'optimizer' } }).endTaxAdjustedReal).toBe(r.score);
    expect(improve(p, pol, { maxEvaluations: 400 }).windows).toEqual(r.windows);
  });

  it('writes no conversion when a mode owns conversions', () => {
    const p = plan('G');
    expect(p.conversion.optimize).toBe(false);
    const r = improve(p, seed(p, 'taxable'), { maxEvaluations: 400 });
    expect(r.moves.length).toBeGreaterThan(0);
    expect(r.windows.every((w) => w.convAmt === undefined)).toBe(true);
  });

  it('never raises a pre-lock year\'s pre-tax share', () => {
    const p = plan('Z58');
    const pol = { windows: seeds(p, 59).find((s) => s.id === 'roth')!.windows, source: 'optimizer' as const };
    const r = improve(p, pol, { maxEvaluations: 600, lockPreTaxBeforeAge: 59 });
    r.windows.forEach((w, i) => { if (w.fromAge < 59) expect(w.pctTraditional).toBeLessThanOrEqual(pol.windows[i].pctTraditional); });
  });

  it('with noRoundTrip, never raises the round-trip volume (P5.8)', () => {
    const p = shiftRetirementAge(plan('B-owned'), 55);
    const pol = { windows: seeds(p, 59).find((s) => s.id === 'screen:convfill-100800')!.windows, source: 'optimizer' as const };
    const base = roundTripVolume(runProjection(p, { policy: pol }));
    const free = improve(p, pol, { maxEvaluations: 2000, lockPreTaxBeforeAge: 59 });
    const clean = improve(p, pol, { maxEvaluations: 2000, lockPreTaxBeforeAge: 59, noRoundTrip: true });
    expect(roundTripVolume(free.proj)).toBeGreaterThan(base + 1);
    expect(roundTripVolume(clean.proj)).toBeLessThanOrEqual(base + 1);
    expect(clean.score).toBeGreaterThan(clean.baseScore);
  });

  it('with holdLock, never makes the projection draw pre-tax before the lock (P5.8)', () => {
    const p = shiftRetirementAge(plan('B-owned'), 55);
    const pol = { windows: seeds(p, 59).find((s) => s.id === 'screen:convfill-100800')!.windows, source: 'optimizer' as const };
    const drawsEarly = (r: { proj: { rows: Array<{ ageA: number; netSpend: number; wdTrd: number }> } }) => r.proj.rows.some((x) => x.ageA < 59 && x.netSpend > 0 && x.wdTrd > 1);
    const opts = { maxEvaluations: 3000, lockPreTaxBeforeAge: 59, noRoundTrip: true };
    expect(drawsEarly(improve(p, pol, opts))).toBe(true);
    const held = improve(p, pol, { ...opts, holdLock: true });
    expect(drawsEarly(held)).toBe(false);
    expect(held.score).toBeGreaterThan(held.baseScore);
  });

  it('jumps a year across the split grid', () => {
    const p = plan('C');
    const r = improve(p, seed(p, 'taxable'), { families: ['jump'], maxEvaluations: 300 });
    expect(r.moves.length).toBeGreaterThan(0);
    expect(r.moves.every((m) => m.kind === 'jump' && m.ages.length === 1)).toBe(true);
    expect(r.gainByKind.jump).toBeCloseTo(r.score - r.baseScore, 6);
  });
});

describe('rates', () => {
  it('match the audit\'s measured rates where the decision years agree', () => {
    const p = plan('Z58');
    const pol = seed(p, 'pretax');
    const ws = expandPerYear(p, pol);
    const s = new Search(p, decisionYears(p).from, ws, { maxEvaluations: Infinity, minGain: 1, lockAge: -Infinity });
    expect(measureRates(ws, s.proj, s.firstAge, s.project)).toEqual(effectiveMarginalRates(p, pol));
  });
});
