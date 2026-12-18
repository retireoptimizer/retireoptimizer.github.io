import { asOfYear } from '../asOf';
import type { Brackets, IrmaaTier, LawEntry, LawField, LawValues, LawYear } from './types';
import { y2026 } from './y2026';
import { y2027 } from './y2027';

export type { AcaBand, Brackets, IrmaaTier, LawField, LawValues, LawYear } from './types';
export { y2026 } from './y2026';

/** Published law years (2027 law-year plan, D3). Never delete 2026: it anchors goldens and bit-exact. */
export const LAW_YEARS: Readonly<Record<number, LawEntry>> = { 2026: y2026, 2027: y2027 };
const YEARS = Object.keys(LAW_YEARS).map(Number).sort((a, b) => a - b);

/** Assumed CPI for a year with no published values. A fixed, documented assumption that does not
 *  depend on the plan, so the UI and every engine realm agree without a plan in hand. */
export const FALLBACK_CPI = 0.025;

const floorTo = (step: number) => (x: number) => Math.floor(x / step) * step;
const nearest = (step: number) => (x: number) => Math.round(x / step) * step;
const bounds = (round: (x: number) => number) => (b: Brackets, f: number): Brackets =>
  b.map(([top, rate]) => [top === Infinity ? top : round(top * f), rate] as const);
const tiers = (b: ReadonlyArray<IrmaaTier>, f: number): ReadonlyArray<IrmaaTier> => b.map((t) => ({
  magiTop: t.magiTop === Infinity ? t.magiTop : nearest(1_000)(t.magiTop * f),
  partB: nearest(0.1)(t.partB * f),
  partD: nearest(0.1)(t.partD * f),
}));
const amount = (round: (x: number) => number) => (v: number, f: number) => round(v * f);

/** How each field is carried to a later year by factor `f` = (1 + FALLBACK_CPI)^years, with its
 *  statutory rounding. Used only for estimated values. */
const INDEX: { [K in LawField]: (v: LawValues[K], f: number) => LawValues[K] } = {
  // IRC §1(f)(7)(A): bracket amounts rounded down to a multiple of $25.
  fedBracketsMFJ: bounds(floorTo(25)),
  fedBracketsSingle: bounds(floorTo(25)),
  // §63(c)(4)(B)(ii): standard deduction and additional amounts rounded down to a multiple of $50.
  stdDeductionMFJ: amount(floorTo(50)),
  stdDeductionSingle: amount(floorTo(50)),
  seniorAddonMFJ: amount(floorTo(50)),
  seniorAddonSingle: amount(floorTo(50)),
  // §1(h)(1) breakpoints are indexed under §1(f), same $25 rounding.
  ltcgBracketsMFJ: bounds(floorTo(25)),
  ltcgBracketsSingle: bounds(floorTo(25)),
  // §219(b)(5)(C): limit rounded down to a multiple of $500; catch-up (iii) to a multiple of $100.
  iraContribLimit: amount(floorTo(500)),
  iraCatchup: amount(floorTo(100)),
  // §408(d)(8)(G): rounded down to a multiple of $1,000.
  qcdLimit: amount(floorTo(1_000)),
  // §223(g)(2): rounded down to a multiple of $50.
  hsaLimitSelf: amount(floorTo(50)),
  hsaLimitFamily: amount(floorTo(50)),
  // HHS rounds the guidelines to whole tens of dollars (administrative, not statutory).
  fplBase: amount(nearest(10)),
  fplIncrement: amount(nearest(10)),
  // Indexed to premium vs income growth, not CPI: carried unchanged.
  acaPctBands: (v) => v,
  // SSA §1839(i)(5): thresholds to the nearest $1,000; CMS sets the surcharges (to the dime here).
  irmaaTiersMFJ: tiers,
  irmaaTiersSingle: tiers,
};
const FIELDS = Object.keys(INDEX) as LawField[];

function indexed<K extends LawField>(k: K, v: LawValues[K], years: number): LawValues[K] {
  return years === 0 ? v : INDEX[k](v, (1 + FALLBACK_CPI) ** years);
}

const memo = new Map<number, LawYear>();

/** The law for a tax year:
 *  - before the first published year: that year's law, unchanged;
 *  - a published year: its fields, the rest carried from the previous resolved year by
 *    FALLBACK_CPI (estimated);
 *  - after the last published year: the last one carried forward by FALLBACK_CPI, every field
 *    estimated. Memoized per year. */
export function lawFor(year: number): LawYear {
  const hit = memo.get(year);
  if (hit) return hit;
  const first = YEARS[0], last = YEARS[YEARS.length - 1];
  let out: LawYear;
  if (year <= first) {
    const e = LAW_YEARS[first];
    out = { ...(e.values as LawValues), year, source: e.source, estimated: new Set(FIELDS.filter((k) => !(k in e.values))) };
  } else if (year > last) {
    const base = lawFor(last);
    const values = {} as Record<LawField, unknown>;
    for (const k of FIELDS) values[k] = indexed(k, base[k] as never, year - last);
    out = { ...(values as unknown as LawValues), year, source: {}, estimated: new Set(FIELDS) };
  } else {
    const prevYear = [...YEARS].reverse().find((y) => y < year)!;
    const prev = lawFor(prevYear);
    const e = LAW_YEARS[year];
    const values = {} as Record<LawField, unknown>;
    const estimated = new Set<LawField>();
    for (const k of FIELDS) {
      if (k in e.values) values[k] = e.values[k];
      else { values[k] = indexed(k, prev[k] as never, year - prevYear); estimated.add(k); }
    }
    out = { ...(values as unknown as LawValues), year, source: e.source, estimated };
  }
  memo.set(year, out);
  return out;
}

/** " est." when any of `fields` is estimated in `l` (not published for that year), else "". The UI
 *  marker for federal law values (2027 law-year plan, P5.2; same text as the state notes, PS.6). */
export function estMark(l: LawYear, ...fields: LawField[]): string {
  return fields.some((f) => l.estimated.has(f)) ? ' est.' : '';
}

let current: LawYear | undefined;

/** The session's law (`lawFor(asOfYear())`). Cheap enough for hot paths, but hoist it once per
 *  function where a loop reads it. */
export function law(): LawYear {
  const y = asOfYear();
  if (current?.year !== y) current = lawFor(y);
  return current;
}
