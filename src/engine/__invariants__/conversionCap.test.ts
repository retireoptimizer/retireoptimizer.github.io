import { afterAll, describe, it, expect } from 'vitest';
import { effectiveBracketCeiling, runProjection } from '../projection';
import type { BlendPolicy, BlendWindow } from '../blendPolicy';
import type { Plan } from '../../schemas/plan';
import * as G from '../__golden/plans';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { bracketFillYears, bracketTopFor, capViolations, type CapCheck } from './conversionCap';
import { FED_BRACKETS_MFJ, FED_BRACKETS_SINGLE } from '../taxConstants';

/** Bracket-fill conversion cap (docs/conversion-cap/design.md). C0 recorded the breaches (design §5)
 *  as `.fails` cases; C1 (in-loop sizing) and C2 (survivor mapping, §6.3) flipped them to `it`. */

pinDate();
afterAll(unpinDate);

const goldens = (Object.entries(G) as [string, () => Plan][]).filter(([k]) => /^plan[A-Z]_/.test(k));

/** A user report reduced to its facts: MFJ, $3M pre-tax, $500k brokerage at $0 basis, an optimizer
 *  result drawing 100% taxable for life, 12% bracket-fill conversions, tax paid from brokerage, ACA. */
function brokerageRunsDry(): Plan {
  const p = G.planA_simple();
  return {
    ...p,
    personA: { ...p.personA, dob: '1966-01-01', retirementAge: 60, planThroughAge: 90, ssPIA: 0, ssClaimAge: 67 },
    personB: { ...p.personB!, dob: '1969-01-01', retirementAge: 57, planThroughAge: 90, ssPIA: 0, ssClaimAge: 67 },
    portfolio: {
      personA: { ...p.portfolio.personA, taxable: 500_000, taxableBasis: 0, traditional: 3_000_000, roth: 1_000_000, annualContribution: 0 },
      personB: { ...p.portfolio.personB!, taxable: 0, taxableBasis: 0, traditional: 0, roth: 0, annualContribution: 0 },
    },
    incomeStreams: [],
    expenseStreams: [{ id: 'hh', description: 'Household', whose: 'Household', startAge: 60, end: { mode: 'lastSurvivor' }, survivorPct: 1, annualAmount: 50_000, inflationPct: { mode: 'cpi' } }],
    state: 'NONE',
    assumptions: {
      ...p.assumptions, taxableReturn: 0.078, taxableDivYield: 0.01, taxableQualifiedPct: 0.8, tradReturn: 0.078, rothReturn: 0.09,
      inflation: 0.025, modelACA: true, acaHouseholdSize: 3, acaBenchmarkPremium: 20_000, acaNoSubsidy: false, acaStartAgeA: 50,
    },
    conversion: { mode: 'bracket-fill', startAge: 60, endAge: 85, autoAmount: 70_000, bracketCeiling: 100_800, manualSchedule: {}, optimize: false },
    payTaxFromBrokerage: true,
    customPolicy: { windows: [{ fromAge: 60, toAge: 93, pctTaxable: 1, pctTraditional: 0, pctRoth: 0 }], source: 'optimizer', goal: 'max-end-balance' },
  };
}

const split = (pctTaxable: number, pctTraditional: number, pctRoth: number): BlendPolicy =>
  ({ windows: [{ fromAge: 0, toAge: 200, pctTaxable, pctTraditional, pctRoth }], source: 'optimizer' });

/** design §5: every withdrawal setting × every golden plan, 12% top for the plan's own status, ages 55-85. */
const SETUPS: [string, Partial<Plan>, BlendPolicy | undefined][] = [
  ['taxfirst', { withdrawalStrategy: 'taxfirst' }, undefined],
  ['tradfirst', { withdrawalStrategy: 'tradfirst' }, undefined],
  ['rothfirst', { withdrawalStrategy: 'rothfirst' }, undefined],
  ['proportional', { withdrawalStrategy: 'proportional' }, undefined],
  ['bracketfill withdrawals', { withdrawalStrategy: 'bracketfill', withdrawalBracketCeiling: 100_800 }, undefined],
  ['schedule 100/0/0', {}, split(1, 0, 0)],
  ['schedule 0/100/0', {}, split(0, 1, 0)],
  ['schedule 50/50/0', {}, split(0.5, 0.5, 0)],
  ['schedule 0/0/100', {}, split(0, 0, 1)],
];

function sweep(): { own: CapCheck[]; survivor: CapCheck[]; under: CapCheck[]; flagWrong: string[] } {
  const own: CapCheck[] = [], survivor: CapCheck[] = [], under: CapCheck[] = [], flagWrong: string[] = [];
  for (const [, patch, policy] of SETUPS) {
    for (const [, mk] of goldens) {
      const base = mk();
      const plan: Plan = {
        ...base, ...patch, customPolicy: undefined,
        conversion: { ...base.conversion, mode: 'bracket-fill', bracketCeiling: base.personB ? 100_800 : 50_400, startAge: 55, endAge: 85, optimize: false },
      };
      const proj = runProjection(plan, policy ? { policy } : undefined);
      const v = capViolations(plan, proj, policy);
      for (const o of v.over) (base.personB && o.row.filingStatus === 'Single' ? survivor : own).push(o);
      under.push(...v.under);
      // §6.4: flagged exactly when the year ends above the (mapped) top with nothing converted.
      const basis = base.personB ? 'MFJ' : 'Single';
      for (const r of bracketFillYears(plan, proj, policy)) {
        const excess = r.ordIncome - r.stdDeduction - bracketTopFor(plan.conversion.bracketCeiling, basis, r.filingStatus) * r.inflationFactor;
        const expected = excess > 1 && r.rothConv <= 1;
        if (!!r.convCapExceeded !== expected && Math.abs(excess - 1) > 0.01) flagWrong.push(`${mk.name} age ${r.ageA}: flag ${r.convCapExceeded} excess ${excess.toFixed(2)}`);
      }
    }
  }
  return { own, survivor, under, flagWrong };
}

const ages = (cs: CapCheck[]) => cs.map((c) => c.row.ageA);

describe('bracket-fill conversion cap', () => {
  const s = sweep();

  // C0 record (2026-12-12): own-status over 554 yrs (worst $233k today's $), survivor over 119, under 16.
  it('C1: never ends above the bracket top in the plan\'s own filing status', () => {
    expect(s.own.length).toBe(0);
  });

  it('C2: never ends above the mapped bracket top in survivor years', () => {
    expect(s.survivor.length).toBe(0);
  });

  it('C2: convCapExceeded flags exactly the years required income alone passes the top', () => {
    expect(s.flagWrong).toEqual([]);
  });

  it('C1: fills to the bracket top unless pre-tax money ran out or a Roth draw nets the room', () => {
    expect(s.under.length).toBe(0);
  });

  it('C1: brokerage running dry under a 100%-taxable schedule stays under the 12% top', () => {
    const plan = brokerageRunsDry();
    expect(ages(capViolations(plan, runProjection(plan)).over)).toEqual([]);
  });

  it('C1: the conversion does not depend on the schedule naming a bucket that is empty', () => {
    const plan = brokerageRunsDry();
    const literal = runProjection(plan);
    const windows: BlendWindow[] = literal.rows.filter((r) => r.ageA >= 60).map((r) => {
      const dead = r.wdTax < 1 && r.endTaxable < 1;
      return { fromAge: r.ageA, toAge: r.ageA, pctTaxable: dead ? 0 : 1, pctTraditional: dead ? 1 : 0, pctRoth: 0 };
    });
    const honest = runProjection({ ...plan, customPolicy: { windows, source: 'optimizer', goal: 'max-end-balance' } });
    expect(honest.rows.map((r) => Math.round(r.rothConv))).toEqual(literal.rows.map((r) => Math.round(r.rothConv)));
  });

  it('C2: planF (all pre-tax) passes the top on required draws alone; every conversion year is flagged and noted', () => {
    const plan = G.planF_allTradCouple();
    const proj = runProjection(plan, { explain: true });
    const years = bracketFillYears(plan, proj);
    expect(years.length).toBeGreaterThan(0);
    expect(years.filter((r) => !r.convCapExceeded || r.rothConv > 0).map((r) => r.ageA)).toEqual([]);
    const noted = new Set(proj.decisionNotes.filter((n) => n.code === 'conv-cap-exceeded').map((n) => n.ageA));
    expect(years.map((r) => r.ageA).filter((a) => !noted.has(a))).toEqual([]);
  });

  it('C4: each bracket-fill year\'s binding conversion note cites the row\'s final conversion', () => {
    const wrong: string[] = [];
    for (const [, patch, policy] of SETUPS) {
      for (const [name, mk] of goldens) {
        const base = mk();
        const plan: Plan = {
          ...base, ...patch, customPolicy: undefined,
          conversion: { ...base.conversion, mode: 'bracket-fill', bracketCeiling: base.personB ? 100_800 : 50_400, startAge: 55, endAge: 85, optimize: false },
        };
        const proj = runProjection(plan, { explain: true, ...(policy ? { policy } : {}) });
        for (const r of bracketFillYears(plan, proj, policy)) {
          if (r.rothConv <= 1) continue;
          const n = proj.decisionNotes.find((d) => d.ageA === r.ageA && d.binding && d.code.startsWith('conv-'));
          if (!n || Math.abs((n.amounts?.conv ?? NaN) - r.rothConv) > 1) wrong.push(`${name} age ${r.ageA}: note ${n?.amounts?.conv} row ${r.rothConv}`);
        }
      }
    }
    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it('golden bracket-fill plans C and G hold the cap as configured', () => {
    for (const plan of [G.planC_bracketFillConv(), G.planG_californiaCouple()]) {
      const proj = runProjection(plan);
      expect(proj.rows.some((r) => r.rothConv > 0)).toBe(true);
      expect(ages(capViolations(plan, proj).over)).toEqual([]);
    }
  });
});

describe('effectiveBracketCeiling maps a stored ceiling by bracket index (design §6.3)', () => {
  it('same status: the stored value, unchanged', () => {
    expect(effectiveBracketCeiling(100_800, 'MFJ', 'MFJ')).toBe(100_800);
    expect(effectiveBracketCeiling(123_456, 'Single', 'Single')).toBe(123_456);
  });
  it('MFJ tops map to the Single top of the same bracket, and back', () => {
    FED_BRACKETS_MFJ.forEach(([top], k) => {
      if (!Number.isFinite(top)) return;
      expect(effectiveBracketCeiling(top, 'Single', 'MFJ')).toBe(FED_BRACKETS_SINGLE[k][0]);
      expect(effectiveBracketCeiling(FED_BRACKETS_SINGLE[k][0], 'MFJ', 'Single')).toBe(top);
    });
  });
  it('a value inside a bracket maps through the bracket that contains it', () => {
    expect(effectiveBracketCeiling(150_000, 'Single', 'MFJ')).toBe(FED_BRACKETS_SINGLE[2][0]);
  });
});

describe('fixed-amount conversions are honored (design §5.1)', () => {
  const AMT = 70_000;
  const schedule = Object.fromEntries(Array.from({ length: 36 }, (_, i) => [String(50 + i), AMT]));
  const convWindows: BlendWindow[] = Array.from({ length: 61 }, (_, i) =>
    ({ fromAge: 40 + i, toAge: 40 + i, pctTaxable: 1, pctTraditional: 0, pctRoth: 0, convAmt: 40 + i <= 85 ? AMT : 0 }));
  const cases: [string, (p: Plan) => Plan, BlendPolicy | undefined, boolean][] = [
    ['manual', (p) => ({ ...p, conversion: { ...p.conversion, mode: 'manual', manualSchedule: schedule, optimize: false } }), undefined, false],
    ['auto-window', (p) => ({ ...p, conversion: { ...p.conversion, mode: 'auto-window', autoAmount: AMT, startAge: 50, endAge: 85, optimize: false } }), undefined, true],
    ['schedule convAmt', (p) => ({ ...p, conversion: { ...p.conversion, mode: 'off', optimize: true } }), { windows: convWindows, source: 'optimizer' }, true],
  ];

  for (const [name, mk, policy, retiredOnly] of cases) {
    it(`${name}: the amount (inflated), or what pre-tax holds when it runs out`, () => {
      for (const [, g] of goldens) {
        const base = g();
        const plan = mk({ ...base, customPolicy: undefined });
        for (const r of runProjection(plan, policy ? { policy } : undefined).rows) {
          if (r.ageA < 50 || r.ageA > 85) continue;
          const retired = r.ageA >= base.personA.retirementAge
            || (base.personB != null && r.ageB !== undefined && r.ageB >= base.personB.retirementAge);
          if (retiredOnly && !retired) continue;
          const target = AMT * r.inflationFactor;
          expect(r.rothConv, `${name} age ${r.ageA}`).toBeLessThanOrEqual(target + 1);
          if (r.endTraditional > 1) expect(r.rothConv, `${name} age ${r.ageA}`).toBeGreaterThanOrEqual(target - 1);
        }
      }
    });
  }
});
