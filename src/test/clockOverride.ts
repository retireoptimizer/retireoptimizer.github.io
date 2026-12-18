import { vi } from 'vitest';

/** Vitest setup file (2027 law-year plan, P0). With `FIREOPT_FAKE_NOW` set, every test file starts
 *  with `Date` faked to that instant, so `pnpm test:fast:2027` runs the suite as if it were that day.
 *  Only Date is faked (as in `pinDate`), so performance timers and optimizer budgets stay real.
 *  Files that call `pinDate` still run at `PINNED_NOW`; `unpinDate` returns to this clock. */
const raw = process.env.FIREOPT_FAKE_NOW;
if (raw !== undefined && Number.isNaN(Date.parse(raw))) throw new Error(`FIREOPT_FAKE_NOW is not a date: ${raw}`);

/** The faked "now", or undefined when the suite runs on the real clock. */
export const FAKE_NOW: string | undefined = raw;

/** Puts the clock back to the session's baseline: `FAKE_NOW` if set, else real time. */
export function restoreClock(): void {
  if (FAKE_NOW === undefined) { vi.useRealTimers(); return; }
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(FAKE_NOW));
}

restoreClock();
