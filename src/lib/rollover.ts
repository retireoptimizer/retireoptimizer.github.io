import { asOfYear, calendarYearNow } from '../engine/asOf';
import { engineCallsInFlight, onAsOfMismatch } from '../engine/workerClient';
import { useToastStore } from '../store/useToastStore';

/** Rollover watcher (2027 law-year plan, D2). The session's year is fixed at boot; when the calendar
 *  passes it, the page reloads so every realm (main thread, engine worker, improve pool) restarts on
 *  the new year at once. A reload is the only way the year changes, so a switch is never partial.
 *  The persisted plan is written to localStorage synchronously, so a reload loses nothing. */

const CHECK_MS = 60_000;
/** Last law year this browser was shown; a newer session year gets the one-time notice. */
const SEEN_KEY = 'fireopt-law-year-seen';

/** Reload only once the calendar has passed the session's year and no engine call is in flight
 *  (a finished run's result carries the old year and shows as out of date after the reload). */
export function shouldReload(calendarYear: number, sessionYear: number, callsInFlight: number): boolean {
  return calendarYear > sessionYear && callsInFlight === 0;
}

/** The notice to show for this session, or null. Records the newest year seen; a first visit
 *  (nothing recorded) shows nothing. */
export function newLawYearNotice(sessionYear: number, storage: Pick<Storage, 'getItem' | 'setItem'>): string | null {
  const seen = Number(storage.getItem(SEEN_KEY));
  if (seen >= sessionYear) return null;
  storage.setItem(SEEN_KEY, String(sessionYear));
  if (!seen) return null;
  return `New tax year: FireOpt now uses ${sessionYear} tax law. Update your Jan 1 balances.`;
}

function storage(): Pick<Storage, 'getItem' | 'setItem'> | null {
  try { return window.localStorage; } catch { return null; }
}

/** `watchCalendar` is false under `?asOf` (QA pins the year; no notice, no reload at midnight). The
 *  mismatch guard runs either way. */
export function startRolloverWatcher({ watchCalendar }: { watchCalendar: boolean }): void {
  let reloading = false;
  onAsOfMismatch(() => {
    if (reloading) return;
    reloading = true;
    useToastStore.getState().show('err', 'The app needs to reload for the new tax year.');
    setTimeout(() => window.location.reload(), 2000);
  });
  if (!watchCalendar) return;

  const session = asOfYear();
  const store = storage();
  const notice = store ? newLawYearNotice(session, store) : null;
  // After the first render, so AppShell's toast is mounted.
  if (notice) setTimeout(() => useToastStore.getState().show('info', notice), 1500);

  const check = () => {
    if (reloading || !shouldReload(calendarYearNow(), session, engineCallsInFlight())) return;
    reloading = true;
    window.location.reload();
  };
  setInterval(check, CHECK_MS);
  window.addEventListener('focus', check);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
}
