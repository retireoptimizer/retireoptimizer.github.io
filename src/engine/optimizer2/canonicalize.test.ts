import { describe, expect, it } from 'vitest';
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { runProjection } from '../projection';
import { optimizerInput } from '../strategy/optimizerInput';
import { handPlan } from '../__golden/lpFidelityCases';
import { canonicalize, compact, lossBudget } from './canonicalize';
import { lockHolds } from './core/solve';
import { decisionYears } from './core/years';

/** P4.3 canonicalize on hand plans (fast tier). */

const owned = (p: Plan): Plan => optimizerInput({ ...p, conversion: { ...p.conversion, mode: 'off', optimize: true } });
const perYear = (p: Plan, f: (age: number, k: number) => Omit<BlendWindow, 'fromAge' | 'toAge'>): BlendWindow[] => {
  const { from, to } = decisionYears(p);
  return Array.from({ length: to - from + 1 }, (_, k) => ({ fromAge: from + k, toAge: from + k, ...f(from + k, k) }));
};
const score = (p: Plan, windows: BlendWindow[]) => runProjection(p, { policy: { windows, source: 'optimizer' } });
const roundTrips = (p: Plan, windows: BlendWindow[]) => score(p, windows).rows.filter((r) => r.rothConv > 1 && r.wdRth > 1).length;

describe('canonicalize', () => {
  const plan = owned(handPlan({ age: 62, years: 30, ss: 24_000, taxable: 100_000, traditional: 1_500_000, roth: 300_000, spend: 70_000 }));
  // Roth-heavy draws with conversions every year: round-trips, a fractional convAmt and a lone small conversion.
  const messy = perYear(plan, (age, k) => ({
    pctTaxable: 0.2, pctTraditional: k % 3 === 0 ? 0.45 : 0.4, pctRoth: k % 3 === 0 ? 0.35 : 0.4,
    convAmt: k < 8 ? 30_000.4 : k === 15 ? 60 : 0,
  }));

  it('removes round-trips within the loss budget, integer convAmt, compact = expand', () => {
    expect(roundTrips(plan, messy)).toBeGreaterThan(0);
    const c = canonicalize(plan, messy);
    expect(roundTrips(plan, c.windows)).toBe(0);
    expect(c.roundTripLeft).toBe(false);
    expect(c.loss - c.roundTripCost).toBeLessThanOrEqual(c.budget);
    expect(c.budget).toBe(lossBudget(score(plan, messy).endTaxAdjustedReal));
    expect(c.windows.every((w) => w.convAmt == null || Number.isInteger(w.convAmt))).toBe(true);
    // The compacted policy (what applyResultToPlan stores) is the same plan as the per-year one.
    const fromCompact = runProjection(plan, { policy: { windows: compact(c.windows), source: 'optimizer' } });
    expect(fromCompact.endTaxAdjustedReal).toBe(c.proj.endTaxAdjustedReal);
    expect(score(plan, c.windows).endTaxAdjustedReal).toBe(c.score);
  });

  it('is a fixed point: canonicalize twice = once', () => {
    const once = canonicalize(plan, messy);
    const twice = canonicalize(plan, once.windows);
    expect(once.capBound).toBe(false);
    expect(twice.windows).toEqual(once.windows);
    expect(twice.loss).toBe(0);
  });

  it('never adds conversion years and leaves mode-owned conversions unwritten', () => {
    const years = (ws: BlendWindow[]) => ws.filter((w) => (w.convAmt ?? 0) > 0).length;
    expect(years(canonicalize(plan, messy).windows)).toBeLessThanOrEqual(years(messy));
    const mode: Plan = optimizerInput({ ...plan, conversion: { ...plan.conversion, mode: 'bracket-fill', optimize: false } });
    const c = canonicalize(mode, messy.map((w) => ({ ...w, convAmt: undefined })));
    expect(c.windows.every((w) => w.convAmt === undefined)).toBe(true);
    expect(c.loss).toBeLessThanOrEqual(c.budget);
  });

  it('holds the pre-tax lock and the legacy floor the input meets', () => {
    const young = owned(handPlan({ age: 52, years: 38, ss: 20_000, taxable: 900_000, traditional: 900_000, roth: 300_000, spend: 50_000 }));
    const locked = perYear(young, (age) => (age < 59
      ? { pctTaxable: age % 2 ? 0.7 : 0.6, pctTraditional: 0, pctRoth: age % 2 ? 0.3 : 0.4, convAmt: 0 }
      : { pctTaxable: 0.3, pctTraditional: 0.5, pctRoth: 0.2, convAmt: age < 65 ? 20_000 : 0 }));
    const input = score(young, locked);
    expect(lockHolds(input, 59)).toBe(true);
    const legacy = input.endTaxAdjustedReal - 100;
    const c = canonicalize(young, locked, { lockAge: 59, legacy });
    expect(lockHolds(c.proj, 59)).toBe(true);
    expect(c.windows.filter((w) => w.fromAge < 59).every((w) => w.pctTraditional === 0)).toBe(true);
    expect(c.proj.ranOut).toBe(false);
    expect(c.proj.endTaxAdjustedReal).toBeGreaterThanOrEqual(legacy);
    expect(c.loss).toBeLessThanOrEqual(c.budget);
  });
});
