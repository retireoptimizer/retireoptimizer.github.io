import { asOfYear } from '../engine/asOf';

/**
 * Exact age as of today using full DOB, not just birth year.
 * Returns the last birthday age, not the "age you turn this year."
 * The year is the session's as-of year (so `?asOf` and the rollover agree); month and day are today's.
 */
export function exactAgeFromDob(iso: string): number {
  if (!iso || iso.length < 10) return 0;
  if (isNaN(new Date(iso).getTime())) return 0;
  // Year, month and day from the string: `new Date(iso)` is UTC midnight, the previous local day
  // west of Greenwich.
  const month = parseInt(iso.slice(5, 7), 10) - 1, day = parseInt(iso.slice(8, 10), 10);
  const today = new Date();
  let age = asOfYear() - parseInt(iso.slice(0, 4), 10);
  const hadBirthday =
    today.getMonth() > month ||
    (today.getMonth() === month && today.getDate() >= day);
  if (!hadBirthday) age -= 1;
  return age;
}

/**
 * Calendar-year age: the age the person turns this calendar year (= what the engine uses).
 * Matches projection.ts ageAt() — planStartYear - birthYear.
 */
export function calendarYearAge(iso: string): number {
  if (!iso || iso.length < 4) return 0;
  return asOfYear() - parseInt(iso.slice(0, 4), 10);
}

/**
 * Age chip label: shows exact age and, if the birthday hasn't happened yet this year,
 * a note that they turn (calendarYearAge) this year.
 */
export function ageChipLabel(iso: string): string {
  const exact = exactAgeFromDob(iso);
  const cal = calendarYearAge(iso);
  if (exact <= 0) return 'Invalid';
  if (cal > exact) return `Age ${exact} · turns ${cal} this year`;
  return `Age ${exact}`;
}
