import { afterAll, beforeAll } from 'vitest';
import { setAsOfYear } from '../asOf';
import { LEGACY_RESULT_YEAR } from '../strategy/savedPlan';

/** Runs the enclosing describe as a 2026 session (2027 law-year plan, D5). For tests of results saved
 *  without a year (pre-v41 files, `fromFlat`): they were made in 2026, so they are fresh only in a 2026
 *  session and stale with reason 'year' after (planMigrationV41.test.ts covers that). Sets the as-of
 *  year only, not Date, so ages keep the real month and day; a no-op when the clock is in 2026. */
export function legacySession(): void {
  beforeAll(() => setAsOfYear(LEGACY_RESULT_YEAR));
  afterAll(() => setAsOfYear(undefined));
}
