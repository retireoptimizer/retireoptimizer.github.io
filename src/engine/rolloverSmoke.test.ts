import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as golden from './__golden/plans';
import { runProjection } from './projection';
import { runMonteCarlo } from './monteCarlo';
import { previewAllPresets } from './presetPreview';
import { computePlanWarnings } from './planWarnings';
import { asOfYear } from './asOf';
import { unpinDate } from './__regression__/snapshotUtil';
import type { Plan } from '../schemas/plan';

/** Multi-year smoke test (2027 law-year plan, P5.3): under clocks in 2027, 2028 (first fully
 *  estimated law year), 2035 and 2100, every golden plan A–S projects, runs a small Monte Carlo,
 *  previews the presets and builds its warnings without throwing, with finite output (R2). */
const PLANS = Object.entries(golden)
  .filter(([name, fn]) => /^plan[A-S]_/.test(name) && typeof fn === 'function')
  .map(([name, fn]) => [name, fn as () => Plan] as const);

/** The plan with every DOB moved `years` later, so the household is the same age in the pinned year. */
function aged(plan: Plan, years: number): Plan {
  const shift = (dob: string) => `${Number(dob.slice(0, 4)) + years}${dob.slice(4)}`;
  return {
    ...plan,
    personA: { ...plan.personA, dob: shift(plan.personA.dob) },
    ...(plan.personB ? { personB: { ...plan.personB, dob: shift(plan.personB.dob) } } : {}),
  };
}

const finiteRow = (row: object) =>
  Object.entries(row).filter(([, v]) => typeof v === 'number' && !Number.isFinite(v)).map(([k]) => k);

describe.each([2027, 2028, 2035, 2100])('rollover smoke at %i', (year) => {
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(`${year}-06-15T12:00:00Z`));
  });
  afterAll(() => unpinDate());

  it('covers goldens A–S', () => {
    expect(asOfYear()).toBe(year);
    expect(PLANS.map(([n]) => n[4])).toEqual([...'ABCDEFGHIJKLMNOPQRS']);
  });

  it.each(PLANS)('%s', (_name, make) => {
    // Golden DOBs are fixed, so by 2100 every plan is past its horizon: the plan as is must give an
    // empty projection without crashing, and the aged copy runs real years on that year's law.
    expect(() => runProjection(make())).not.toThrow();
    const plan = aged(make(), year - 2026);
    const proj = runProjection(plan);
    expect(proj.rows.length).toBeGreaterThan(0);
    for (const r of proj.rows) expect(finiteRow(r), `row ${r.year}`).toEqual([]);
    expect(Number.isFinite(proj.endTotalReal) && Number.isFinite(proj.lifetimeFedTax)).toBe(true);

    const mc = runMonteCarlo(plan, { trials: 20, seed: 1 });
    expect(Number.isFinite(mc.successRate) && mc.p50.every(Number.isFinite)).toBe(true);

    for (const m of Object.values(previewAllPresets(plan))) {
      expect(Number.isFinite(m.endBalance) && Number.isFinite(m.lifetimeFedTax)).toBe(true);
    }
    expect(Array.isArray(computePlanWarnings(plan))).toBe(true);
  });
});
