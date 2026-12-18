import type { FilingStatus } from '../filingStatus';
import { LAW_YEARS, estMark, law, y2026 } from './index';
import type { Brackets, LawYear } from './types';

/** Bracket-ceiling identity (2027 law-year plan, D4). A stored bracket ceiling (conversion or
 *  withdrawal bracket-fill) is a bracket ID: the top of a federal bracket in the table the plan files
 *  under (`basis`, MFJ when it has person B). It is stored as that bracket's canonical 2026 top, so
 *  picking a bracket never changes a plan's key from one year to the next, and resolved to the same
 *  bracket's top in the session's law. A value that is no known top is a custom dollar amount
 *  (today's $) and passes through. A custom value equal to a known top is read as that bracket.
 *
 *  Known tops are the published tops of every LAW_YEARS entry. 2025 tops are not: the v10 migration
 *  rewrote the MFJ ones, and reading the rest as brackets would move 2026 results. */

const table = (l: { fedBracketsMFJ: Brackets; fedBracketsSingle: Brackets }, basis: FilingStatus) =>
  basis === 'MFJ' ? l.fedBracketsMFJ : l.fedBracketsSingle;

const CANONICAL: Record<FilingStatus, Brackets> = {
  MFJ: y2026.values.fedBracketsMFJ!,
  Single: y2026.values.fedBracketsSingle!,
};

function knownTops(basis: FilingStatus): ReadonlyMap<number, number> {
  const m = new Map<number, number>();
  for (const e of Object.values(LAW_YEARS)) {
    const t = basis === 'MFJ' ? e.values.fedBracketsMFJ : e.values.fedBracketsSingle;
    t?.forEach(([top], i) => { if (top !== Infinity && !m.has(top)) m.set(top, i); });
  }
  return m;
}
const KNOWN: Record<FilingStatus, ReadonlyMap<number, number>> = { MFJ: knownTops('MFJ'), Single: knownTops('Single') };

/** Index into `basis`'s bracket table when `stored` is a known top; undefined for a custom amount. */
export function ceilingBracketIndex(stored: number, basis: FilingStatus): number | undefined {
  return KNOWN[basis].get(stored);
}

/** The value to store for `stored`: the canonical 2026 top of its bracket, or `stored` if custom. */
export function canonicalCeiling(stored: number, basis: FilingStatus): number {
  const i = ceilingBracketIndex(stored, basis);
  return i === undefined ? stored : CANONICAL[basis][i][0];
}

/** Dollar ceiling (today's $) in `l`: the same bracket's top, or `stored` if custom. */
export function resolveCeiling(stored: number, basis: FilingStatus, l: LawYear = law()): number {
  const i = ceilingBracketIndex(stored, basis);
  return i === undefined ? stored : table(l, basis)[i][0];
}

/** The pickers' choices: the first `count` brackets of `basis`, valued by canonical top (what is
 *  stored) and labelled with the session law's top; `est` is " est." when that table is estimated. */
export function ceilingOptions(basis: FilingStatus, count = 5): Array<{ value: number; rate: number; top: number; est: string }> {
  const l = law();
  const t = table(l, basis);
  const est = estMark(l, basis === 'MFJ' ? 'fedBracketsMFJ' : 'fedBracketsSingle');
  return CANONICAL[basis].slice(0, count).map(([value, rate], i) => ({ value, rate, top: t[i][0], est }));
}
