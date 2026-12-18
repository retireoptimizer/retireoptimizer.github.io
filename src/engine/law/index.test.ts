import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { FALLBACK_CPI, LAW_YEARS, estMark, law, lawFor, type LawField, type LawYear } from './index';
import * as statutory from './statutory';
import { setAsOfYear } from '../asOf';

afterEach(() => setAsOfYear(undefined));

/** Every export of the former taxConstants.ts, captured before the move (Infinity as "Infinity"). */
const OLD = JSON.parse(readFileSync('src/engine/law/__fixtures__/taxConstants-2026.json', 'utf8'),
  (_k, v) => (v === 'Infinity' ? Infinity : v)) as Record<string, unknown>;

const OLD_NAME: Record<LawField, string> = {
  fedBracketsMFJ: 'FED_BRACKETS_MFJ', fedBracketsSingle: 'FED_BRACKETS_SINGLE',
  stdDeductionMFJ: 'STANDARD_DEDUCTION_MFJ', stdDeductionSingle: 'STANDARD_DEDUCTION_SINGLE',
  seniorAddonMFJ: 'SENIOR_ADDON_MFJ', seniorAddonSingle: 'SENIOR_ADDON_SINGLE',
  ltcgBracketsMFJ: 'LTCG_BRACKETS_MFJ', ltcgBracketsSingle: 'LTCG_BRACKETS_SINGLE',
  iraContribLimit: 'IRA_CONTRIB_LIMIT', iraCatchup: 'IRA_CATCHUP', qcdLimit: 'QCD_LIMIT_2026',
  hsaLimitSelf: 'HSA_LIMIT_SELF_2026', hsaLimitFamily: 'HSA_LIMIT_FAMILY_2026',
  fplBase: 'FPL_BASE', fplIncrement: 'FPL_INCREMENT', acaPctBands: 'ACA_PCT_BANDS',
  irmaaTiersMFJ: 'IRMAA_TIERS_MFJ', irmaaTiersSingle: 'IRMAA_TIERS_SINGLE',
};
const FIELDS = Object.keys(OLD_NAME) as LawField[];
const DOLLAR_BRACKETS = ['fedBracketsMFJ', 'fedBracketsSingle', 'ltcgBracketsMFJ', 'ltcgBracketsSingle'] as const;

describe('law tables (2027 law-year plan, D3)', () => {
  it('lawFor(2026) is exactly the former 2026 constants, nothing estimated', () => {
    const l = lawFor(2026);
    for (const k of FIELDS) expect(l[k], k).toEqual(OLD[OLD_NAME[k]]);
    expect(l.estimated.size).toBe(0);
    expect(Object.keys(l.source).sort()).toEqual([...FIELDS].sort());
  });

  it('statutory.ts holds every other former export, unchanged (TAX_YEAR dropped: unused)', () => {
    const moved = new Set([...Object.values(OLD_NAME), 'TAX_YEAR']);
    const rest = Object.keys(OLD).filter((k) => !moved.has(k)).sort();
    expect(Object.keys(statutory).sort()).toEqual(rest);
    for (const k of rest) expect((statutory as Record<string, unknown>)[k], k).toEqual(OLD[k]);
  });

  it('a field a published year leaves out is the previous year indexed by FALLBACK_CPI, marked estimated', () => {
    const a = lawFor(2026), b = lawFor(2027);
    const published = Object.keys(LAW_YEARS[2027].values) as LawField[];
    for (const k of FIELDS) expect(b.estimated.has(k), k).toBe(!published.includes(k));
    if (!published.includes('hsaLimitFamily')) {
      expect(b.hsaLimitFamily).toBe(Math.floor((a.hsaLimitFamily * (1 + FALLBACK_CPI)) / 50) * 50);
    }
    if (!published.includes('fedBracketsMFJ')) {
      expect(b.fedBracketsMFJ[1][0]).toBe(Math.floor((a.fedBracketsMFJ[1][0] * (1 + FALLBACK_CPI)) / 25) * 25);
    }
    if (!published.includes('acaPctBands')) expect(b.acaPctBands).toEqual(a.acaPctBands);
  });

  it('2027 is fully published (P5.1): nothing estimated, every field cited, spot values from R.1–R.4', () => {
    const l = lawFor(2027);
    expect(l.estimated.size).toBe(0);
    expect(Object.keys(l.source).sort()).toEqual([...FIELDS].sort());
    expect(l.fedBracketsMFJ.map(([t]) => t)).toEqual([25600, 104050, 218250, 416650, 529100, 793650, Infinity]);
    expect(l.fedBracketsSingle[1][0]).toBe(52025);
    expect([l.stdDeductionMFJ, l.stdDeductionSingle, l.seniorAddonMFJ, l.seniorAddonSingle]).toEqual([33200, 16600, 1700, 2100]);
    expect(l.ltcgBracketsMFJ[0][0]).toBe(102100);
    expect([l.iraContribLimit, l.iraCatchup, l.qcdLimit, l.hsaLimitSelf, l.hsaLimitFamily]).toEqual([7500, 1100, 114000, 4500, 9000]);
    expect([l.fplBase, l.fplIncrement]).toEqual([15960, 5680]);
    expect(l.acaPctBands[5]).toEqual([3.00, 4.00, 0.1022, 0.1022]);
    expect(l.irmaaTiersMFJ[1]).toEqual({ magiTop: 282000, partB: 83.70, partD: 15.40 });
    expect(l.irmaaTiersSingle[4].magiTop).toBe(500000);
    // Same structure as 2026 (bracket ceiling identity, D4).
    const a = lawFor(2026);
    for (const k of DOLLAR_BRACKETS) expect(l[k].map(([, r]) => r), k).toEqual(a[k].map(([, r]) => r));
    expect(l.irmaaTiersMFJ.length).toBe(a.irmaaTiersMFJ.length);
  });

  it('a year past the last published one is that year carried forward, every field estimated', () => {
    const last = Math.max(...Object.keys(LAW_YEARS).map(Number));
    const l = lawFor(last + 1), p = lawFor(last);
    expect(l.estimated.size).toBe(FIELDS.length);
    expect(l.iraContribLimit).toBe(Math.floor((p.iraContribLimit * (1 + FALLBACK_CPI)) / 500) * 500);
    expect(l.qcdLimit).toBe(Math.floor((p.qcdLimit * (1 + FALLBACK_CPI)) / 1000) * 1000);
    expect(l.irmaaTiersMFJ[1].magiTop).toBe(Math.round((p.irmaaTiersMFJ[1].magiTop * (1 + FALLBACK_CPI)) / 1000) * 1000);
    expect(lawFor(last + 1)).toBe(l); // memoized
  });

  it('a year before the first is the first, unchanged', () => {
    expect({ ...lawFor(2020), year: 0 }).toEqual({ ...lawFor(2026), year: 0 });
    expect(lawFor(2020).year).toBe(2020);
  });

  it('2026 through 2100: finite, increasing, same bracket structure and rates as 2026', () => {
    const base = lawFor(2026);
    const shape = (l: LawYear) => DOLLAR_BRACKETS.map((k) => l[k].map(([, rate]) => rate));
    let prev = base;
    for (let y = 2026; y <= 2100; y++) {
      const l = lawFor(y);
      expect(shape(l), String(y)).toEqual(shape(base));
      expect(l.irmaaTiersMFJ.length).toBe(base.irmaaTiersMFJ.length);
      expect(l.acaPctBands.length).toBe(base.acaPctBands.length);
      for (const k of DOLLAR_BRACKETS) {
        const tops = l[k].map(([top]) => top);
        expect(tops[tops.length - 1]).toBe(Infinity);
        for (let i = 1; i < tops.length; i++) expect(tops[i], `${y} ${k}`).toBeGreaterThan(tops[i - 1]);
        tops.slice(0, -1).forEach((t, i) => expect(t, `${y} ${k}[${i}]`).toBeGreaterThanOrEqual(prev[k][i][0]));
      }
      for (const k of ['stdDeductionMFJ', 'stdDeductionSingle', 'iraContribLimit', 'qcdLimit', 'hsaLimitSelf', 'hsaLimitFamily', 'fplBase'] as const) {
        expect(Number.isFinite(l[k]) && l[k] > 0, `${y} ${k}`).toBe(true);
        expect(l[k]).toBeGreaterThanOrEqual(prev[k]);
      }
      prev = l;
    }
  });

  it('estMark is " est." when any named field is estimated (P5.2)', () => {
    expect(estMark(lawFor(2027), 'irmaaTiersMFJ', 'fedBracketsMFJ')).toBe('');
    expect(estMark(lawFor(2028), 'irmaaTiersMFJ')).toBe(' est.');
    const partial = { ...lawFor(2027), estimated: new Set<LawField>(['irmaaTiersSingle']) };
    expect(estMark(partial, 'irmaaTiersMFJ')).toBe('');
    expect(estMark(partial, 'irmaaTiersMFJ', 'irmaaTiersSingle')).toBe(' est.');
  });

  it('law() is the session year\'s law', () => {
    setAsOfYear(2026);
    expect(law()).toBe(lawFor(2026));
    setAsOfYear(2031);
    expect(law()).toBe(lawFor(2031));
  });
});
