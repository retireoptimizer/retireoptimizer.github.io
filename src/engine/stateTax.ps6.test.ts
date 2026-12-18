import { afterEach, describe, expect, it } from 'vitest';
import { setAsOfYear } from './asOf';
import { hasStateIncomeTax, stateNote, stateProfile, stateRateRange, stateTax, stateTaxDetail } from './stateTax';
import { runProjection } from './projection';
import { planA_simple, planQ_qcdGiver } from './__golden/plans';

/** PS.6 (2027 law-year plan, D8): UI notes are built from the law tables, name the law year, and mark
 *  amounts not yet published "est.". */
afterEach(() => setAsOfYear(undefined));

describe('stateNote', () => {
  it('IL 2026: published exemption, law year, AGI cap', () => {
    expect(stateNote('IL', 2026)).toBe(
      'Flat 4.95% after $2,925/person + $1,000/person (65+) exemption (2026 law) · No exemption above $250K AGI ($500K joint)'
      + ' · Retirement distributions and SS fully exempt · Capital gains taxed as ordinary income');
  });
  it('IL 2027: the exemption is not published yet, so it is estimated', () => {
    expect(stateNote('IL', 2027)).toContain('$2,975 est./person');
    expect(stateNote('IL', 2027)).toContain('(2027 law)');
  });
  it('NY follows the enacted schedule: 2026, 2027–32, 2033+', () => {
    expect(stateNote('NY', 2026)).toContain('Progressive 3.9%–10.9% (2026 law');
    expect(stateNote('NY', 2027)).toContain('Progressive 3.8%–10.9% (2027 law');
    expect(stateNote('NY', 2033)).toContain('Progressive 3.8%–8.82% (2033 law');
    expect(stateNote('NY', 2026)).toContain('$20K/person retirement exclusion from age 59½');
    expect(stateNote('NY', 2026)).toContain('Std deduction $8,000 single / $16,050 MFJ');
    expect(stateNote('NY', 2026)).not.toContain('est.');
  });
  it('states without amounts keep their fixed note; stateProfile carries the session-year note', () => {
    expect(stateNote('TX', 2026)).toBe('No state income tax');
    expect(stateNote('ZZ', 2026)).toBe('');
    setAsOfYear(2027);
    expect(stateProfile('IL')!.note).toBe(stateNote('IL', 2027));
  });
});

describe('hasStateIncomeTax / stateRateRange', () => {
  it('a bracketed state with no flat rate is taxed (NY was shown as untaxed before PS.6)', () => {
    expect(stateProfile('NY', 2026)!.effectiveRate).toBe(0);
    expect(hasStateIncomeTax('NY', undefined, 2026)).toBe(true);
    expect(hasStateIncomeTax('IL', undefined, 2026)).toBe(true);
    for (const s of ['TX', 'FL', 'WA', 'NONE']) expect(hasStateIncomeTax(s, undefined, 2026), s).toBe(false);
    expect(hasStateIncomeTax('CUSTOM', 0.05, 2026)).toBe(true);
    expect(hasStateIncomeTax('CUSTOM', 0, 2026)).toBe(false);
  });
  it('rate range: brackets give min–max, flat gives null', () => {
    expect(stateRateRange(stateProfile('NY', 2026)!.brackets)).toBe('3.9%–10.9%');
    expect(stateRateRange(stateProfile('IL', 2026)!.brackets)).toBeNull();
  });
});

describe('stateTaxDetail: marginal rate (folded into PS.7)', () => {
  it('NY: the rate of the bracket holding the last taxable dollar', () => {
    setAsOfYear(2026);
    // MFJ 2026: taxable 60,000 − 16,050 = 43,950, in the 4th bracket (27,900–161,550) at 5.4%.
    expect(stateTaxDetail('NY', 60_000, 0, 2, 1, 0, undefined, 0, 0, 2026).marginalRate).toBe(0.054);
    // On a bracket top the last dollar is still in that bracket.
    expect(stateTaxDetail('NY', 17_150 + 16_050, 0, 2, 1, 0, undefined, 0, 0, 2026).marginalRate).toBe(0.039);
    expect(stateTaxDetail('NY', 30_000_000, 0, 2, 1, 0, undefined, 0, 0, 2026).marginalRate).toBe(0.109);
  });
  it('flat and custom: the rate; nothing taxable: 0; tax equals stateTax', () => {
    setAsOfYear(2026);
    expect(stateTaxDetail('IL', 100_000, 0, 2, 1, 2, undefined, 0, 0, 2026).marginalRate).toBe(0.0495);
    expect(stateTaxDetail('CUSTOM', 100_000, 0, 2, 1, 0, 0.05, 0, 0, 2026).marginalRate).toBe(0.05);
    expect(stateTaxDetail('IL', 5_000, 0, 2, 1, 2, undefined, 0, 0, 2026)).toEqual({ tax: 0, marginalRate: 0 });
    expect(stateTaxDetail('TX', 100_000, 0, 2, 1, 0, undefined, 0, 0, 2026).marginalRate).toBe(0);
    expect(stateTaxDetail('NY', 80_000, 30_000, 2, 1, 0, undefined, 0, 0, 2030).tax).toBe(stateTax('NY', 80_000, 30_000, 2, 1, 0, undefined, 0, 0, 2030));
  });
  it('projection rows: NY reports its bracket rate whenever it taxes; IL keeps the flat rate', () => {
    setAsOfYear(2026);
    const q = runProjection(planQ_qcdGiver()).rows;
    expect(q.some((r) => r.stateTaxAmt > 0)).toBe(true);
    for (const r of q) expect(r.stateMarginalRate > 0).toBe(r.stateTaxAmt > 0);
    for (const r of runProjection(planA_simple()).rows) expect(r.stateMarginalRate).toBe(r.stateTaxAmt > 0 ? 0.0495 : 0);
  });
});
