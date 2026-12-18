import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { planA_simple, planF_allTradCouple } from './__golden/plans';
import { runProjection, effectiveBracketCeiling, type ProjectionRow } from './projection';
import { lawFor } from './law';
import { canonicalCeiling, ceilingBracketIndex, ceilingOptions, resolveCeiling } from './law/ceiling';
import { federalPovertyLevel } from './aca';
import { qcdLimit } from './qcd';
import { hsaBaseLimit } from './hsa';
import { irmaaMonthlySurcharge } from './irmaa';
import { extractConstants } from './optimizer2/propose/lp/constants';
import { fedBrackets } from './optimizer2/propose/lp/model';
import { seeds } from './optimizer2/propose/seeds';
import { anchorsFor, KINK_MARGIN } from './optimizer2/moves/anchor';
import { irmaaHeadroomNote } from './explain/headroom';
import { enginePlan, resultStatus, staleReason } from './strategy/savedPlan';
import { importPlanFromJSON } from '../storage/exportImport';
import { asOfYear } from './asOf';
import { unpinDate } from './__regression__/snapshotUtil';

/** Rollover integration (2027 law-year plan, P5.3): with the clock in 2027, every engine realm reads
 *  the published 2027 law at year 0 — projection, LP, seeds/anchors, explain notes — and a plan saved
 *  in 2026 loads with its result stale for the year and its ceilings on the 2027 bracket tops. */
const L = lawFor(2027);

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2027-06-15T12:00:00Z'));
});
afterAll(() => unpinDate());

describe('rollover to 2027', () => {
  it('the session year is 2027 and its law is fully published', () => {
    expect(asOfYear()).toBe(2027);
    expect(L.estimated.size).toBe(0);
  });

  it('year-0 limits, FPL and IRMAA are the 2027 values', () => {
    expect(federalPovertyLevel(1)).toBe(15_960);
    expect(federalPovertyLevel(3)).toBe(15_960 + 2 * 5_680);
    expect(qcdLimit(1)).toBe(114_000);
    expect(hsaBaseLimit('self', 1)).toBe(4_500);
    expect(hsaBaseLimit('family', 1)).toBe(9_000);
    expect(irmaaMonthlySurcharge(223_999, 1, 'MFJ')).toBe(0);
    expect(irmaaMonthlySurcharge(224_000, 1, 'MFJ')).toBeCloseTo(83.70 + 15.40, 10);
    expect(irmaaMonthlySurcharge(112_000, 1, 'Single')).toBeCloseTo(83.70 + 15.40, 10);
  });

  it('year-0 projection standard deduction and bracket ceiling are 2027 law', () => {
    const plan = planF_allTradCouple();
    const r = runProjection(plan).rows[0];
    const n65 = [r.ageA, r.ageB].filter((a) => a !== undefined && a >= 65).length;
    const base = r.filingStatus === 'MFJ' ? L.stdDeductionMFJ + n65 * L.seniorAddonMFJ : L.stdDeductionSingle + n65 * L.seniorAddonSingle;
    expect(r.inflationFactor).toBe(1);
    expect(r.stdDeduction - r.seniorBonus - r.charityDeduction).toBe(base);
    expect(effectiveBracketCeiling(100_800, 'MFJ', 'MFJ')).toBe(104_050);
    expect(effectiveBracketCeiling(100_800, 'Single', 'MFJ')).toBe(52_025);
  });

  it('the LP reads the same tops and deduction as the projection (B2)', () => {
    const plan = planF_allTradCouple();
    const proj = runProjection(plan);
    expect(fedBrackets('MFJ')).toEqual(L.fedBracketsMFJ);
    expect(fedBrackets('Single')).toEqual(L.fedBracketsSingle);
    const c = extractConstants(plan, proj);
    expect(c.years[0].calYear).toBe(2027);
    c.years.slice(0, 5).forEach((y, i) => expect(y.stdD).toBe(proj.rows[i].stdDeduction - proj.rows[i].seniorBonus));
  });

  it('seeds store canonical 2026 tops that resolve to the 2027 tops; anchors target 2027 dollars', () => {
    // planA keeps its bracket-fill screens after de-duplication (planF's collapse into taxfirst).
    const ids = seeds(planA_simple()).map((s) => s.id).filter((id) => /-\d+$/.test(id));
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const v = Number(id.slice(id.lastIndexOf('-') + 1));
      const i = ceilingBracketIndex(v, 'MFJ');
      expect(i, id).toBeDefined();
      expect(canonicalCeiling(v, 'MFJ'), id).toBe(v);
      expect(resolveCeiling(v, 'MFJ', L), id).toBe(L.fedBracketsMFJ[i!][0]);
    }
    const plan = planF_allTradCouple();
    const proj = runProjection(plan);
    const row = proj.rows.find((r) => r.ageA >= 63 && r.filingStatus === 'MFJ')!;
    const a = anchorsFor(plan, row);
    const f = row.inflationFactor;
    expect(a.find((x) => x.label === '12% bracket top')!.target).toBe(104_050 * f - KINK_MARGIN);
    expect(a.map((x) => x.label)).toContain('IRMAA tier $224K');
  });

  it('explain notes cite the 2027 IRMAA threshold', () => {
    const row = (ageA: number, magi: number) => ({
      ageA, magi, exemptInterest: 0, filingStatus: 'MFJ', inflationFactor: 1, year: ageA - 63,
    }) as unknown as ProjectionRow;
    const rows = [row(63, 220_000), row(64, 0), row(65, 0)];
    const note = irmaaHeadroomNote(rows, 0)!;
    expect(note.amounts.threshold).toBe(224_000);
    expect(note.amounts.headroom).toBe(4_000);
    expect(note.text).toContain('$4,000 below the tier 1 threshold');
  });

  it('a plan saved in 2026 loads stale for the year, with its ceiling on the 2027 top of 12%', () => {
    const r = importPlanFromJSON(readFileSync('src/engine/__fixtures__/exports/fireopt-optimized.json', 'utf8'));
    expect(r.error).toBeUndefined();
    const saved = r.plan!;
    expect(saved.strategy.result).toBeDefined();
    expect(resultStatus(saved)).toBe('stale');
    expect(staleReason(saved)).toBe('year');
    const plan = enginePlan(saved);
    const basis = plan.personB ? 'MFJ' : 'Single';
    const stored = plan.conversion.bracketCeiling;
    const i = ceilingBracketIndex(stored, basis)!;
    expect(L.fedBracketsMFJ[i][1]).toBe(0.12);
    expect(resolveCeiling(stored, basis)).toBe(104_050);
    // The picker selects the canonical value, labelled with the 2027 top and no "est.".
    const opt = ceilingOptions(basis).find((o) => o.value === canonicalCeiling(stored, basis))!;
    expect(opt).toMatchObject({ rate: 0.12, top: 104_050, est: '' });
  });
});
