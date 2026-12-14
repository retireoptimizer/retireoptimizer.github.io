import { afterEach, describe, expect, it, vi } from 'vitest';
import { AS_OF_MAX, AS_OF_MIN, asOfYear, calendarYearNow, setAsOfYear, urlAsOf } from './asOf';
import { restoreClock } from '../test/clockOverride';
import { calendarYearAge, exactAgeFromDob } from '../lib/ageUtils';

afterEach(() => { setAsOfYear(undefined); restoreClock(); });

const at = (iso: string) => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(iso)); };

describe('asOfYear (2027 law-year plan, D1)', () => {
  it('follows Date when no session year is set', () => {
    at('2027-03-01T12:00:00Z');
    expect(asOfYear()).toBe(2027);
    at('2031-06-15T12:00:00Z');
    expect(asOfYear()).toBe(2031);
  });

  it('a session year wins over the calendar, which calendarYearNow still reports', () => {
    at('2026-12-31T23:59:00');
    setAsOfYear(2026);
    at('2027-01-01T00:00:30');
    expect(asOfYear()).toBe(2026);
    expect(calendarYearNow()).toBe(2027);
    setAsOfYear(undefined);
    expect(asOfYear()).toBe(2027);
  });

  it('urlAsOf accepts only a four-digit year in AS_OF_MIN..AS_OF_MAX', () => {
    expect([AS_OF_MIN, AS_OF_MAX]).toEqual([2026, 2100]);
    expect(urlAsOf('?asOf=2027')).toBe(2027);
    expect(urlAsOf('?x=1&asOf=2100')).toBe(2100);
    expect(urlAsOf('asOf=2026')).toBe(2026);
    for (const bad of ['', '?asOf=', '?asOf=2025', '?asOf=2101', '?asOf=27', '?asOf=2027.5', '?asOf=20270', '?asOf=abcd', '?asof=2027']) {
      expect(urlAsOf(bad), bad).toBeUndefined();
    }
  });
});

describe('ageUtils on the session year', () => {
  it('calendarYearAge and exactAgeFromDob use asOfYear for the year, today for month and day', () => {
    at('2026-06-15T12:00:00');
    expect(calendarYearAge('1970-09-01')).toBe(56);
    expect(exactAgeFromDob('1970-09-01')).toBe(55);
    expect(exactAgeFromDob('1970-06-15')).toBe(56);
    setAsOfYear(2027);
    expect(calendarYearAge('1970-09-01')).toBe(57);
    expect(exactAgeFromDob('1970-09-01')).toBe(56);
  });

  it('a Jan 1 birthday counts on Jan 1 in any time zone (month and day come from the string)', () => {
    at('2027-01-01T09:00:00');
    expect(exactAgeFromDob('1970-01-01')).toBe(57);
    at('2026-12-31T20:00:00');
    expect(exactAgeFromDob('1970-01-01')).toBe(56);
  });

  it('invalid input is 0', () => {
    expect(exactAgeFromDob('')).toBe(0);
    expect(exactAgeFromDob('1970-13-45')).toBe(0);
    expect(calendarYearAge('')).toBe(0);
  });
});
