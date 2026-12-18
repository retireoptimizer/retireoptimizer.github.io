import { describe, expect, it, vi } from 'vitest';

// rollover.ts imports the engine worker client (a Vite `?worker` import); only the pure rules are tested here.
vi.mock('../engine/workerClient', () => ({ engineCallsInFlight: () => 0, onAsOfMismatch: () => {} }));
const { newLawYearNotice, shouldReload } = await import('./rollover');

function memStorage(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, m };
}

describe('rollover watcher rules (2027 law-year plan, D2)', () => {
  it('reloads only after the calendar passes the session year, and only when no engine call is in flight', () => {
    expect(shouldReload(2026, 2026, 0)).toBe(false);
    expect(shouldReload(2027, 2026, 0)).toBe(true);
    expect(shouldReload(2027, 2026, 1)).toBe(false);
    expect(shouldReload(2026, 2027, 0)).toBe(false); // ?asOf ahead of the calendar never reloads
  });

  it('shows the new-law-year notice once per year, never on a first visit', () => {
    const s = memStorage();
    expect(newLawYearNotice(2026, s)).toBeNull();
    expect(newLawYearNotice(2026, s)).toBeNull();
    expect(newLawYearNotice(2027, s)).toBe('New tax year: FireOpt now uses 2027 tax law. Update your Jan 1 balances.');
    expect(newLawYearNotice(2027, s)).toBeNull();
    expect(s.m.get('fireopt-law-year-seen')).toBe('2027');
  });

  it('an older session after a newer one (a cached tab) shows nothing and does not move the record back', () => {
    const s = memStorage({ 'fireopt-law-year-seen': '2027' });
    expect(newLawYearNotice(2026, s)).toBeNull();
    expect(s.m.get('fireopt-law-year-seen')).toBe('2027');
  });
});
