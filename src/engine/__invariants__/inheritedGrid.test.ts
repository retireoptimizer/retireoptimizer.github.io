import { afterAll, beforeAll, describe, it, expect, vi } from 'vitest';
import { runProjection } from '../projection';
import { assertProjectionInvariants } from './assertions';
import type { Plan, LumpSumEvent } from '../../schemas/plan';
import * as G from '../__golden/plans';
import { unpinDate } from '../__regression__/snapshotUtil';

/** Inherited IRA/Roth grid (M12): the forced distribution must be reserved before strategy draws and
 *  conversions, and the tracked inherited balance must never exceed the account that holds it. */
const STRATS: Plan['withdrawalStrategy'][] = ['taxfirst', 'tradfirst', 'rothfirst', 'proportional', 'bracketfill'];
const BUCKETS = ['inheritedPreTaxIRA', 'inheritedRoth'] as const;
const OWN = [0, 50_000, 400_000];
const TAXABLE = [0, 100_000, 1_000_000];
const CONV = [false, true];
const STARTED = [false, true];

function gridPlan(strat: Plan['withdrawalStrategy'], bucket: typeof BUCKETS[number], own: number, taxable: number, conv: boolean, started: boolean): Plan {
  const p = G.planB_largeTradSingle();
  p.withdrawalStrategy = strat;
  p.portfolio.personA = {
    ...p.portfolio.personA,
    taxable, taxableBasis: taxable * 0.6,
    traditional: bucket === 'inheritedPreTaxIRA' ? own : p.portfolio.personA.traditional,
    roth: bucket === 'inheritedRoth' ? own : p.portfolio.personA.roth,
  };
  if (conv) p.conversion = { ...p.conversion, mode: 'bracket-fill', startAge: 65, endAge: 75, optimize: false };
  const ev: LumpSumEvent = { id: 'inh', description: 'inh', whose: 'A', bucket, age: 66, amount: 300_000, ownerStartedRmds: started };
  p.lumpSumEvents = [ev];
  return p;
}

describe('inherited account grid: reserve forced distributions, track the real balance', () => {
  for (const strat of STRATS) {
    it(strat, () => {
      const failures: string[] = [];
      for (const bucket of BUCKETS) for (const own of OWN) for (const tax of TAXABLE) for (const conv of CONV) for (const started of STARTED) {
        const p = gridPlan(strat, bucket, own, tax, conv, started);
        try { assertProjectionInvariants(runProjection(p), p, { skipSpendingCoverage: true }); }
        catch (e) { failures.push(`${bucket} own=${own} tax=${tax} conv=${conv} started=${started}: ${(e as Error).message.split('\n').slice(0, 2).join(' | ')}`); }
      }
      expect(failures).toEqual([]);
    });
  }
});

describe('inherited account grid: couple, owner per spouse, B dies inside the 10-year window', () => {
  for (const strat of STRATS) {
    it(strat, () => {
      const failures: string[] = [];
      for (const whose of ['A', 'B', 'Household'] as const) for (const bucket of BUCKETS) for (const ownA of OWN) for (const ownB of OWN) for (const conv of CONV) {
        const p = G.planH_survivorMidPlan();
        p.withdrawalStrategy = strat;
        const key = bucket === 'inheritedPreTaxIRA' ? 'traditional' : 'roth';
        p.portfolio.personA = { ...p.portfolio.personA, [key]: ownA, taxable: 50_000, taxableBasis: 30_000 };
        p.portfolio.personB = { ...p.portfolio.personB!, [key]: ownB, taxable: 0, taxableBasis: 0 };
        if (conv) p.conversion = { ...p.conversion, mode: 'bracket-fill', startAge: 65, endAge: 80, optimize: false };
        // A turns 70 when B is 68; B dies at 75 (A 77), three years before the deadline.
        p.lumpSumEvents = [{ id: 'inh', description: 'inh', whose, bucket, age: whose === 'B' ? 68 : 70, amount: 300_000, ownerStartedRmds: true }];
        try {
          const proj = runProjection(p);
          assertProjectionInvariants(proj, p, { skipSpendingCoverage: true });
          const bad = proj.rows.find((r) => r.inheritedTradFromWd > r.wdTrd + 0.01);
          if (bad) throw new Error(`inheritedTradFromWd ${bad.inheritedTradFromWd} > wdTrd ${bad.wdTrd} at ${bad.ageA}`);
        }
        catch (e) { failures.push(`${whose} ${bucket} ownA=${ownA} ownB=${ownB} conv=${conv}: ${(e as Error).message.split('\n').slice(0, 2).join(' | ')}`); }
      }
      expect(failures).toEqual([]);
    });
  }
});

/** Two bugs the grid showed only on a 2027 clock (on 2026 the first stays under the $1 tolerance), so
 *  these run at 2027-01-02 with tight checks. Couple from the grid: A 400k/0 own pre-tax, B 50k/400k. */
describe('inherited account: injection-year and forced-debit regressions (2027 clock)', () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2027-01-02T12:00:00Z')); });
  afterAll(unpinDate);
  const couple = (strat: Plan['withdrawalStrategy'], ownA: number, ownB: number): Plan => {
    const p = G.planH_survivorMidPlan();
    p.withdrawalStrategy = strat;
    p.portfolio.personA = { ...p.portfolio.personA, traditional: ownA, taxable: 50_000, taxableBasis: 30_000 };
    p.portfolio.personB = { ...p.portfolio.personB!, traditional: ownB, taxable: 0, taxableBasis: 0 };
    p.conversion = { ...p.conversion, mode: 'bracket-fill', startAge: 65, endAge: 80, optimize: false };
    p.lumpSumEvents = [{ id: 'inh', description: 'inh', whose: 'A', bucket: 'inheritedPreTaxIRA', age: 70, amount: 300_000, ownerStartedRmds: true }];
    return p;
  };

  it('the cash top-up never draws money injected the same year', () => {
    const r = runProjection(couple('tradfirst', 0, 400_000)).rows.find((x) => x.ageA === 70)!;
    expect(r.begTraditional).toBe(0);
    expect(r.lumpSumInjectTrad).toBe(300_000);
    expect(r.wdTrd).toBe(0);  // was $1.04 (2026 clock: $0.83)
  });

  it("the forced distribution is fully debited when the holder's IRA runs short", () => {
    const p = couple('bracketfill', 400_000, 50_000);
    for (const r of runProjection(p).rows) {
      const g = p.assumptions.tradReturn;
      const pre = Math.max(0, r.begTraditional * (1 + g) - r.wdTrd - r.rmd - (r.qcdBeyondRmd ?? 0) - r.rothConv);
      const expected = pre + (r.lumpSumInjectTrad ?? 0) - (r.lumpSumForcedTradDist ?? 0);
      if (r.contribA + r.contribB === 0) expect(Math.abs(r.endTraditional - expected), `age ${r.ageA}`).toBeLessThan(0.01);  // was $566.25 at 77
    }
  });
});
