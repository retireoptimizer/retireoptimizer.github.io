import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { BlendPolicy, BlendWindow } from '../blendPolicy';
import { runProjection } from '../projection';
import { REC_GOALS } from '../recommender';
import { householdPlanThroughAgeA } from '../planInputKey';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { auditPolicy, bracketInversions, effectiveMarginalRates, expandPerYear, type MarginalRates } from './optimalityAudit';
import { zeroReturnSingle } from '../__golden/zeroReturnSingle';

beforeAll(pinDate);
afterAll(unpinDate);

const score = REC_GOALS['max-end'].score;

/** One window per retirement year with the same split and conversion. */
function constantPolicy(retireAge: number, planToAge: number, w: Omit<BlendWindow, 'fromAge' | 'toAge'>): BlendPolicy {
  const windows: BlendWindow[] = [];
  for (let age = retireAge; age <= planToAge; age++) windows.push({ fromAge: age, toAge: age, ...w });
  return { windows, source: 'optimizer' };
}

describe('expandPerYear', () => {
  it('splits compacted windows into one per age and cold-starts uncovered ages', () => {
    const policy: BlendPolicy = { windows: [{ fromAge: 60, toAge: 62, pctTaxable: 0, pctTraditional: 1, pctRoth: 0, convAmt: 5000 }], source: 'optimizer' };
    const out = expandPerYear(policy, 60, 63);
    expect(out.map((w) => [w.fromAge, w.toAge])).toEqual([[60, 60], [61, 61], [62, 62], [63, 63]]);
    expect(out[1]).toMatchObject({ pctTraditional: 1, convAmt: 5000 });
    expect(out[3]).toMatchObject({ pctTaxable: 1, pctTraditional: 0, convAmt: 0 });
  });

  it('keeps convAmt undefined for a mode-owned policy', () => {
    const policy: BlendPolicy = { windows: [{ fromAge: 60, toAge: 60, pctTaxable: 1, pctTraditional: 0, pctRoth: 0 }], source: 'optimizer' };
    expect(expandPerYear(policy, 60, 61).every((w) => w.convAmt === undefined)).toBe(true);
  });
});

describe('bracketInversions', () => {
  it('pairs a year whose last dollar costs more than another year\'s next dollar', () => {
    const rates = new Map<number, MarginalRates>([
      [60, { down: 0.27, up: 0.27 }],
      [61, { down: 0.17, up: 0.27 }], // filled exactly to a kink: not an inversion against 60
      [62, { down: 0.05, up: 0.05 }],
    ]);
    expect(bracketInversions(rates)).toEqual([
      { highAge: 60, highRate: 0.27, lowAge: 62, lowRate: 0.05 },
      { highAge: 61, highRate: 0.17, lowAge: 62, lowRate: 0.05 },
    ]);
  });

  it('reports nothing when every down rate is within tolerance of every up rate', () => {
    const rates = new Map<number, MarginalRates>([[60, { down: 0.17, up: 0.27 }], [61, { down: 0.17, up: 0.27 }]]);
    expect(bracketInversions(rates)).toEqual([]);
  });
});

describe('effectiveMarginalRates', () => {
  it('sees the Social Security torpedo that the bracket rate misses', () => {
    const plan = zeroReturnSingle();
    const policy = constantPolicy(58, householdPlanThroughAgeA(plan), { pctTaxable: 0, pctTraditional: 0.75, pctRoth: 0.25, convAmt: 0 });
    const proj = runProjection(plan, { policy });
    const rates = effectiveMarginalRates(plan, policy);
    // Age 80: SS $48K plus RMDs — some of the next dollar's SS is taxable, so the measured
    // rate exceeds bracket + state.
    const row = proj.rows.find((r) => r.ageA === 80)!;
    expect(rates.get(80)!.up!).toBeGreaterThan(row.marginalRate + row.stateMarginalRate + 0.05);
  });
});

describe('auditPolicy', () => {
  const plan = zeroReturnSingle();
  const planToAge = householdPlanThroughAgeA(plan);
  // A plausible but bracket-blind policy: 75% pre-tax every year, no conversions.
  const blind = constantPolicy(58, planToAge, { pctTaxable: 0, pctTraditional: 0.75, pctRoth: 0.25, convAmt: 0 });
  // In beforeAll, not at collection: the audit projects, so it must see the pinned year.
  let audit: ReturnType<typeof auditPolicy>;
  beforeAll(() => { audit = auditPolicy(plan, blind); });

  it('scores the input exactly as the optimizer objective does', () => {
    expect(audit.baseScore).toBe(score(runProjection(plan, { policy: blind })));
  });

  it('finds the planted gap and converges', () => {
    expect(audit.converged).toBe(true);
    expect(audit.gap).toBeGreaterThan(2500);
    expect(audit.auditedRanOut).toBe(false);
    expect(audit.moves.length).toBeGreaterThan(0);
    expect(audit.moves.reduce((s, m) => s + m.gain, 0)).toBeCloseTo(audit.gap, 6);
  });

  it('returns a policy that reproduces the audited score', () => {
    expect(score(runProjection(plan, { policy: audit.policy }))).toBe(audit.auditedScore);
    expect(score(audit.projection)).toBe(audit.auditedScore);
  });

  it('removes material inversions on a flat-return plan', () => {
    const material = (xs: typeof audit.baseInversions) => xs.filter((x) => x.highRate - x.lowRate > 0.03);
    expect(material(audit.baseInversions).length).toBeGreaterThan(0);
    expect(material(audit.auditedInversions)).toEqual([]);
  });

  it('finds nothing more in its own converged output', () => {
    const again = auditPolicy(plan, audit.policy);
    expect(again.gap).toBe(0);
    expect(again.moves).toEqual([]);
  });

  it('is deterministic', () => {
    const b = auditPolicy(plan, blind);
    expect(b.auditedScore).toBe(audit.auditedScore);
    expect(b.moves.map((m) => m.description)).toEqual(audit.moves.map((m) => m.description));
  });

  it('honours the evaluation budget', () => {
    const capped = auditPolicy(plan, blind, { maxEvaluations: 300 });
    expect(capped.converged).toBe(false);
    // Rate measurement (two probes per year) runs to completion once started, and runs once more
    // for the audited inversions.
    const years = planToAge - 58 + 1;
    expect(capped.evaluations).toBeLessThanOrEqual(300 + 4 * years + 1);
    expect(capped.gap).toBeGreaterThanOrEqual(0);
  });

  it('never writes a conversion into a mode-owned policy', () => {
    const owned = constantPolicy(58, planToAge, { pctTaxable: 0, pctTraditional: 0.75, pctRoth: 0.25 });
    const a = auditPolicy({ ...plan, conversion: { ...plan.conversion, mode: 'off', optimize: false } }, owned);
    expect(a.policy.windows.every((w) => w.convAmt === undefined)).toBe(true);
    expect(a.moves.every((m) => !m.description.includes('conversion'))).toBe(true);
  });

  it('never raises the pre-tax share before lockPreTaxBeforeAge', () => {
    const noEarlyTrad: BlendPolicy = {
      windows: blind.windows.map((w) => (w.fromAge < 60 ? { ...w, pctTraditional: 0, pctRoth: 1 } : w)),
      source: 'optimizer',
    };
    const a = auditPolicy(plan, noEarlyTrad, { lockPreTaxBeforeAge: 60 });
    expect(a.gap).toBeGreaterThan(0);
    expect(a.policy.windows.filter((w) => w.fromAge < 60).every((w) => w.pctTraditional === 0)).toBe(true);
  });

  it('runs only the requested families', () => {
    const a = auditPolicy(plan, blind, { families: ['polish'] });
    expect(a.moves.every((m) => m.kind === 'polish')).toBe(true);
    expect(a.gainByKind.anchor).toBe(0);
    expect(a.gainByKind.shift).toBe(0);
  });
});
