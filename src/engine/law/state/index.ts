import { asOfYear } from '../../asOf';
import type { StateAmounts, StateField, StateLawTable, StateLawYear } from './types';
import { IL_LAW } from './il';
import { NY_LAW } from './ny';
import { CA_LAW } from './ca';

export type { StateAmounts, StateField, StateFieldClass, StateLawTable, StateLawYear } from './types';

/** States with amounts. Any other code (NONE, TX, FL, WA, CUSTOM) has none: zero rate and amounts. */
export const STATE_LAW: Readonly<Record<string, StateLawTable>> = { IL: IL_LAW, NY: NY_LAW, CA: CA_LAW };

const NO_AMOUNTS: StateAmounts = {
  rate: 0, personalExemptionPerPerson: 0, over65ExemptionPerPerson: 0, retirementExemptionPerPerson: 0,
  stdDeductionSingle: 0, stdDeductionMFJ: 0, bracketsMFJ: null, bracketsSingle: null,
};

const memo = new Map<string, StateLawYear>();

/** A state's amounts for a tax year: every entry up to `year` merged in order, so a field takes its
 *  latest value; a year before the first entry gets the first entry. No indexing yet (PS.2 adds the
 *  indexed-field fallback). Memoized per state and year. */
export function stateLawFor(state: string, year: number): StateLawYear {
  const k = `${state}:${year}`;
  const hit = memo.get(k);
  if (hit) return hit;
  const table = STATE_LAW[state];
  let values: StateAmounts = NO_AMOUNTS;
  const source: Partial<Record<StateField, string>> = {};
  if (table) {
    const ys = Object.keys(table.years).map(Number).sort((a, b) => a - b);
    for (const y of ys) {
      if (y > year && y !== ys[0]) break;
      const e = table.years[y];
      values = { ...values, ...e.values };
      Object.assign(source, e.source);
    }
  }
  const out: StateLawYear = { ...values, state, year, source };
  memo.set(k, out);
  return out;
}

/** The session's state law: `stateLawFor(state, asOfYear())`. */
export function stateLaw(state: string): StateLawYear {
  return stateLawFor(state, asOfYear());
}
