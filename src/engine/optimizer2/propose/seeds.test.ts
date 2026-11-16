import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../../schemas/plan';
import { pinDate, unpinDate } from '../../__regression__/snapshotUtil';
import { fullScenarios } from '../../__scorecard__/scenarios';
import { optimizerInput } from '../../strategy/optimizerInput';
import { runProjection } from '../../projection';
import { decisionYears, expandPerYear } from '../core/years';
import { GRID_STEP, seeds } from './seeds';

/** Crude+ seeds (P3.2). Fast tier. */

beforeAll(pinDate);
afterAll(unpinDate);

const plan = (id: string): Plan => optimizerInput(fullScenarios().find((s) => s.id === id)!.plan());

describe('seeds', () => {
  it('pure splits, the eighths grid and v1\'s screens, unique, over the decision years', () => {
    const p = plan('K-owned');
    const { from, to } = decisionYears(p);
    const ss = seeds(p);
    expect(ss.slice(0, 3).map((s) => s.id)).toEqual(['taxable', 'pretax', 'roth']);
    const n = Math.round(1 / GRID_STEP);
    // Grid corners duplicate the pure splits and are dropped.
    expect(ss.filter((s) => s.id.startsWith('split:'))).toHaveLength(((n + 1) * (n + 2)) / 2 - 3);
    expect(ss.filter((s) => s.id.startsWith('screen:')).map((s) => s.id)).toContain('screen:convfill-211400');
    expect(new Set(ss.map((s) => JSON.stringify(s.windows))).size).toBe(ss.length);
    for (const s of ss) {
      expect(s.windows.map((w) => w.fromAge)).toEqual(Array.from({ length: to - from + 1 }, (_, i) => from + i));
      for (const w of s.windows) expect(w.pctTaxable + w.pctTraditional + w.pctRoth).toBeCloseTo(1, 9);
    }
    expect(seeds(p)).toEqual(ss);
  });

  it('owned: integer conversions (0 off the conversion screens); mode-owned: none written, no conversion screens', () => {
    for (const s of seeds(plan('D-owned'))) {
      for (const w of s.windows) expect(Number.isInteger(w.convAmt)).toBe(true);
      if (!s.id.startsWith('screen:convfill')) expect(s.windows.every((w) => w.convAmt === 0)).toBe(true);
    }
    const mode = seeds(plan('D'));
    expect(mode.every((s) => s.windows.every((w) => w.convAmt === undefined))).toBe(true);
    expect(mode.some((s) => s.id.startsWith('screen:convfill'))).toBe(false);
  });

  it('moves pre-lock pre-tax shares to Roth', () => {
    for (const s of seeds(plan('Z58'), 59)) for (const w of s.windows) if (w.fromAge < 59) expect(w.pctTraditional).toBe(0);
  });

  it('a screen reproduces its preset\'s draws', () => {
    const p = plan('J');
    const s = seeds(p).find((x) => x.id === 'screen:proportional')!;
    const want = runProjection({ ...p, withdrawalStrategy: 'proportional', customPolicy: undefined });
    const got = runProjection(p, { policy: { windows: s.windows, source: 'optimizer' } });
    expect(got.endTaxAdjustedReal).toBeCloseTo(want.endTaxAdjustedReal, -1);
  });
});

describe('decision years', () => {
  it('a year no window covers scores as the taxable-first fill window', () => {
    const p = plan('K');
    const taxable = seeds(p)[0].windows.filter((w) => w.fromAge >= p.personA.retirementAge);
    const pol = { windows: taxable, source: 'optimizer' as const };
    const full = expandPerYear(p, pol);
    expect(full[0].fromAge).toBe(decisionYears(p).from);
    expect(runProjection(p, { policy: { windows: full, source: 'optimizer' } }).endTaxAdjustedReal)
      .toBe(runProjection(p, { policy: pol }).endTaxAdjustedReal);
  });
});
