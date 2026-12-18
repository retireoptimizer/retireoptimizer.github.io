import { asOfYear, calendarYearNow, setAsOfYear, urlAsOf } from '../engine/asOf';

/** Main thread, imported first in `main.tsx`: fixes the session's year before any other module runs
 *  (the persisted plan store migrates while App's imports load). `?asOf=YYYY` overrides it for QA;
 *  otherwise it is today's year until the rollover watcher reloads the page. */
export const asOfFromUrl = urlAsOf(window.location.search);
setAsOfYear(asOfFromUrl ?? calendarYearNow());
if (asOfFromUrl !== undefined) console.info(`[asOf] session year ${asOfYear()} (from ?asOf)`);
