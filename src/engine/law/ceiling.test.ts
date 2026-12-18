import { afterEach, describe, expect, it } from 'vitest';
import { canonicalCeiling, ceilingBracketIndex, ceilingOptions, resolveCeiling } from './ceiling';
import { LAW_YEARS, lawFor, y2026 } from './index';
import { setAsOfYear } from '../asOf';
import { effectiveBracketCeiling } from '../projection';
import type { FilingStatus } from '../filingStatus';

afterEach(() => setAsOfYear(undefined));

const BASES: FilingStatus[] = ['MFJ', 'Single'];
const tops = (basis: FilingStatus, year = 2026) => {
  const l = lawFor(year);
  return (basis === 'MFJ' ? l.fedBracketsMFJ : l.fedBracketsSingle).slice(0, -1).map(([t]) => t);
};
const CUSTOM = [0, 1, 60_000, 100_799, 100_801, 150_000, 999_999];

describe('bracket-ceiling identity (2027 law-year plan, D4)', () => {
  it('every 2026 top maps to its bracket and resolves to itself in 2026', () => {
    for (const basis of BASES) tops(basis).forEach((t, i) => {
      expect(ceilingBracketIndex(t, basis), `${basis} ${t}`).toBe(i);
      expect(canonicalCeiling(t, basis)).toBe(t);
      expect(resolveCeiling(t, basis, lawFor(2026))).toBe(t);
    });
  });

  it('custom amounts pass through unchanged in every year', () => {
    for (const basis of BASES) for (const c of CUSTOM) {
      expect(ceilingBracketIndex(c, basis)).toBeUndefined();
      expect(canonicalCeiling(c, basis)).toBe(c);
      for (const y of [2026, 2027, 2040]) expect(resolveCeiling(c, basis, lawFor(y))).toBe(c);
    }
  });

  it('a stored 2026 top resolves to the same bracket\'s top in later law years', () => {
    for (const basis of BASES) for (const y of [2027, 2028, 2050]) {
      const later = tops(basis, y);
      tops(basis).forEach((t, i) => expect(resolveCeiling(t, basis, lawFor(y)), `${basis} ${y} ${i}`).toBe(later[i]));
    }
    expect(tops('MFJ', 2027)[1]).not.toBe(100_800);
  });

  it('the known tops of one filing status are not read in the other\'s table', () => {
    expect(ceilingBracketIndex(50_400, 'MFJ')).toBeUndefined();
    expect(ceilingBracketIndex(100_800, 'Single')).toBeUndefined();
  });

  it('every published law year has the 2026 bracket count and rates (index mapping stays valid)', () => {
    const rates = (b: ReadonlyArray<readonly [number, number]>) => b.map(([, r]) => r);
    for (const e of Object.values(LAW_YEARS)) {
      if (e.values.fedBracketsMFJ) expect(rates(e.values.fedBracketsMFJ)).toEqual(rates(y2026.values.fedBracketsMFJ!));
      if (e.values.fedBracketsSingle) expect(rates(e.values.fedBracketsSingle)).toEqual(rates(y2026.values.fedBracketsSingle!));
    }
  });

  it('effectiveBracketCeiling resolves a stored top in the session law, including the survivor mapping', () => {
    setAsOfYear(2026);
    expect(effectiveBracketCeiling(100_800, 'MFJ', 'MFJ')).toBe(100_800);
    expect(effectiveBracketCeiling(100_800, 'Single', 'MFJ')).toBe(50_400);
    expect(effectiveBracketCeiling(150_000, 'MFJ', 'MFJ')).toBe(150_000);
    setAsOfYear(2027);
    const l = lawFor(2027);
    expect(effectiveBracketCeiling(100_800, 'MFJ', 'MFJ')).toBe(l.fedBracketsMFJ[1][0]);
    expect(effectiveBracketCeiling(100_800, 'Single', 'MFJ')).toBe(l.fedBracketsSingle[1][0]);
    expect(effectiveBracketCeiling(50_400, 'Single', 'Single')).toBe(l.fedBracketsSingle[1][0]);
    expect(effectiveBracketCeiling(150_000, 'MFJ', 'MFJ')).toBe(150_000);
  });

  it('picker options store canonical tops and show the session law\'s', () => {
    setAsOfYear(2027);
    const o = ceilingOptions('MFJ');
    expect(o.map((x) => x.value)).toEqual(tops('MFJ').slice(0, 5));
    expect(o.map((x) => x.top)).toEqual(tops('MFJ', 2027).slice(0, 5));
    expect(o[1].rate).toBe(0.12);
  });

  it('picker options carry " est." only when the session year\'s brackets are estimated (P5.2)', () => {
    setAsOfYear(2026);
    expect(ceilingOptions('MFJ').every((x) => x.est === '')).toBe(true);
    setAsOfYear(2027);
    expect(ceilingOptions('Single').every((x) => x.est === '')).toBe(true);
    setAsOfYear(2028);
    expect(ceilingOptions('MFJ').every((x) => x.est === ' est.')).toBe(true);
  });
});
