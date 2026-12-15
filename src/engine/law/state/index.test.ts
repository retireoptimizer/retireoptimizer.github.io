import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STATE_PROFILES, stateProfile } from '../../stateTax';
import { STATE_LAW, stateLawFor } from './index';

/** PS.1 (2027 law-year plan, D8): the state law tables reproduce exactly what the engine used before
 *  the move. Snapshot taken from `STATE_PROFILES` before PS.1, Infinity written as "Infinity". */
const before = JSON.parse(
  readFileSync(join(__dirname, '__fixtures__/stateProfiles-2026.json'), 'utf8'),
  (_k, v: unknown) => (v === 'Infinity' ? Infinity : v),
) as Record<string, Record<string, unknown>>;

describe('law/state tables (PS.1)', () => {
  it('cover the same states as before', () => {
    expect(Object.keys(STATE_PROFILES).sort()).toEqual(Object.keys(before).sort());
  });

  for (const year of [2026, 2027, 2035, 2100]) {
    it(`stateProfile(code, ${year}) equals the pre-PS.1 profile for every state`, () => {
      for (const code of Object.keys(before)) {
        const { bracketsSingle, ...p } = stateProfile(code, year)!;
        expect(p, code).toEqual(before[code]);
        // PS.1 keeps v1's single brackets = MFJ brackets; PS.3 separates them.
        expect(bracketsSingle, code).toEqual(before[code].brackets);
      }
    });
  }

  it('IL resolves the published exemption of each year; 2025 and 2026 differ', () => {
    expect(stateLawFor('IL', 2025).personalExemptionPerPerson).toBe(2850);
    expect(stateLawFor('IL', 2026).personalExemptionPerPerson).toBe(2925);
    expect(stateLawFor('IL', 2026).over65ExemptionPerPerson).toBe(1000);
    expect(stateLawFor('IL', 2026).source.personalExemptionPerPerson).toMatch(/FY 2026-15/);
  });

  it('a year before the first entry gets the first entry; an unknown state has no amounts', () => {
    expect(stateLawFor('IL', 2000).personalExemptionPerPerson).toBe(2850);
    expect(stateLawFor('TX', 2026)).toMatchObject({ rate: 0, bracketsMFJ: null, stdDeductionMFJ: 0 });
    expect(stateProfile('ZZ', 2026)).toBeUndefined();
  });

  it('every table classifies every field and its first entry gives every field', () => {
    const fields = Object.keys(stateLawFor('TX', 2026)).filter((k) => !['state', 'year', 'source'].includes(k)).sort();
    for (const [code, t] of Object.entries(STATE_LAW)) {
      expect(Object.keys(t.fieldClass).sort(), code).toEqual(fields);
      const first = Math.min(...Object.keys(t.years).map(Number));
      expect(Object.keys(t.years[first].values).sort(), code).toEqual(fields);
    }
  });
});
