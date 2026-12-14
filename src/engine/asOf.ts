/** The session's "as-of year" (2027 law-year plan, D1): the plan's start year and law year. The only
 *  place the engine and UI read the calendar year (lint-enforced), so every realm agrees on it:
 *  the main thread fixes it at boot (`src/lib/asOfBoot.ts`), the engine worker gets it through
 *  `configureAsOf`, and each improve-pool message carries it. Unset (Node, tests), it follows
 *  `Date`, so `pinDate` and `FIREOPT_FAKE_NOW` keep working. */

/** Range accepted from `?asOf=` (QA override). */
export const AS_OF_MIN = 2026;
export const AS_OF_MAX = 2100;

let override: number | undefined;

/** Local-time bounds of the cached calendar year: `law()` runs ~1,100 times per projection, and
 *  `new Date().getFullYear()` costs ~4× a `Date.now()` comparison. Faked clocks still apply. */
let cachedYear = 0, yearStart = Infinity, yearEnd = -Infinity;

/** The calendar year by the clock, ignoring the session's year (the rollover watcher; Node/tests). */
export function calendarYearNow(): number {
  const now = Date.now();
  if (now < yearStart || now >= yearEnd) {
    cachedYear = new Date(now).getFullYear();
    yearStart = new Date(cachedYear, 0, 1).getTime();
    yearEnd = new Date(cachedYear + 1, 0, 1).getTime();
  }
  return cachedYear;
}

export function asOfYear(): number {
  return override ?? calendarYearNow();
}

export function setAsOfYear(year: number | undefined): void {
  override = year;
}

/** `?asOf=YYYY` from a query string, or undefined if absent or outside AS_OF_MIN..AS_OF_MAX. */
export function urlAsOf(search: string): number | undefined {
  const raw = new URLSearchParams(search).get('asOf');
  if (raw === null || !/^\d{4}$/.test(raw)) return undefined;
  const y = Number(raw);
  return y >= AS_OF_MIN && y <= AS_OF_MAX ? y : undefined;
}

/** A worker reply computed for a different year than this session's (D1 defense in depth). */
export class AsOfMismatch extends Error {
  readonly session: number;
  readonly reply: number;
  constructor(session: number, reply: number) {
    super(`engine replied for ${reply}, session is ${session}`);
    this.name = 'AsOfMismatch';
    this.session = session;
    this.reply = reply;
  }
}
