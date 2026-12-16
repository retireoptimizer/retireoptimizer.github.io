import { asOfYear } from '../../asOf';
import { FALLBACK_CPI } from '../index';
import type { Brackets } from '../types';
import type { StateAmountField, StateAmounts, StateField, StateLawTable, StateLawYear, StateRowAmounts } from './types';
import { IL_LAW } from './il';
import { NY_LAW } from './ny';
import { CA_LAW } from './ca';

export type {
  StateAmounts, StateField, StateFieldClass, StateLawTable, StateLawYear, StateRowAmounts,
} from './types';

/** States with amounts. Any other code (NONE, TX, FL, WA, CUSTOM) has none: zero rate and amounts. */
export const STATE_LAW: Readonly<Record<string, StateLawTable>> = { IL: IL_LAW, NY: NY_LAW, CA: CA_LAW };

const NO_AMOUNTS: StateAmounts = {
  rate: 0, personalExemptionPerPerson: 0, over65ExemptionPerPerson: 0, retirementExemptionPerPerson: 0,
  stdDeductionSingle: 0, stdDeductionMFJ: 0, exemptionAgiCapSingle: Infinity, exemptionAgiCapMFJ: Infinity,
  bracketsMFJ: null, bracketsSingle: null,
};
const AMOUNT_FIELDS: readonly StateAmountField[] = [
  'rate', 'personalExemptionPerPerson', 'over65ExemptionPerPerson', 'retirementExemptionPerPerson',
  'stdDeductionSingle', 'stdDeductionMFJ', 'exemptionAgiCapSingle', 'exemptionAgiCapMFJ',
];
const NONE_ESTIMATED: ReadonlySet<StateField> = new Set();

const memo = new Map<string, StateLawYear>();

/** A state's amounts for a tax year. Entries up to `year` are merged in order, so a field takes its
 *  latest value; a year before the first entry gets the first entry. Past the last entry, indexed
 *  fields are carried by FALLBACK_CPI with their statutory rounding and marked estimated; statutory
 *  fields carry flat. Memoized per state and year. */
export function stateLawFor(state: string, year: number): StateLawYear {
  const k = `${state}:${year}`;
  const hit = memo.get(k);
  if (hit) return hit;
  const table = STATE_LAW[state];
  let values: StateAmounts = NO_AMOUNTS;
  const source: Partial<Record<StateField, string>> = {};
  let estimated = NONE_ESTIMATED;
  if (table) {
    const ys = Object.keys(table.years).map(Number).sort((a, b) => a - b);
    for (const y of ys) {
      if (y > year && y !== ys[0]) break;
      const e = table.years[y];
      values = { ...values, ...e.values };
      Object.assign(source, e.source);
    }
    // Indexed fields not published for `year`: carried from their last published year.
    const est = new Set<StateField>();
    for (const f of AMOUNT_FIELDS) {
      if (table.fieldClass[f] !== 'indexed') continue;
      const published = ys.filter((y) => y <= year && f in table.years[y].values).pop() ?? ys[0];
      const gap = year - published;
      if (gap <= 0) continue;
      const round = table.indexRound?.[f] ?? ((x: number) => x);
      values = { ...values, [f]: round(values[f] * (1 + FALLBACK_CPI) ** gap) };
      est.add(f);
      delete source[f];
    }
    if (est.size) estimated = est;
  }
  const out: StateLawYear = { ...values, state, year, source, estimated };
  memo.set(k, out);
  return out;
}

/** The session's state law: `stateLawFor(state, asOfYear())`. */
export function stateLaw(state: string): StateLawYear {
  return stateLawFor(state, asOfYear());
}

const scaleTops = (b: Brackets | null, f: number): Brackets | null =>
  !b || f === 1 ? b : b.map(([top, rate]) => [top === Infinity ? top : top * f, rate] as const);

/** The amounts one projection row applies (D8): each indexed field from the session's law year ×
 *  `inflationFactor`; each statutory field from the row's calendar year `calYear`, unscaled. The one
 *  resolver for both `stateTax()` and the LP state block, so they cannot drift. */
export function stateRowAmounts(state: string, calYear: number, inflationFactor: number): StateRowAmounts {
  const table = STATE_LAW[state];
  const anchor = stateLaw(state);
  if (!table) return anchor;
  const row = calYear === anchor.year ? anchor : stateLawFor(state, calYear);
  const pick = (f: StateAmountField) => (table.fieldClass[f] === 'indexed' ? anchor[f] * inflationFactor : row[f]);
  const tops = (f: 'bracketsMFJ' | 'bracketsSingle') =>
    (table.fieldClass[f] === 'indexed' ? scaleTops(anchor[f], inflationFactor) : row[f]);
  return {
    rate: pick('rate'),
    personalExemptionPerPerson: pick('personalExemptionPerPerson'),
    over65ExemptionPerPerson: pick('over65ExemptionPerPerson'),
    retirementExemptionPerPerson: pick('retirementExemptionPerPerson'),
    stdDeductionSingle: pick('stdDeductionSingle'),
    stdDeductionMFJ: pick('stdDeductionMFJ'),
    exemptionAgiCapSingle: pick('exemptionAgiCapSingle'),
    exemptionAgiCapMFJ: pick('exemptionAgiCapMFJ'),
    bracketsMFJ: tops('bracketsMFJ'),
    bracketsSingle: tops('bracketsSingle'),
  };
}
