/** Round-trip value study: does converting $X and drawing Roth back out in the same year ever beat
 *  its rewrite (convert $X less, draw $X more pre-tax)?
 *
 *  Max End only: its solve has no `noRoundTrip`, so `s.best` is the unconstrained optimum. Per plan:
 *    raw      — the solve's best policy (round-trips allowed)
 *    norm     — canonicalize with zero budget (normalize only: round-trip rewrite, unreachable, rounding)
 *    shipped  — the goal's shipped score
 *    rt rows  — raw round-trip years, split locked (A's age < lockAge) / unlocked
 *    seasoned — raw policy re-projected with `rothBasis: 0` (5-year conversion seasoning on), to
 *               test whether locked-year value is the missing-seasoning loophole
 *    RT_OUT=<file> RT_ONLY=<ids,> HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/roundTripValue
 *  Research output, no assertions. */
import { writeFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import { setHighsLoader } from '../optimizer2/propose/lp/solve';
import { nodeHighsLoader } from '../optimizer2/propose/lp/highsNode';
import { maxEnd } from '../optimizer2/goals/maxEnd';
import { canonicalize } from '../optimizer2/canonicalize';
import { earlyLockAge } from '../earlyWithdrawal';
import { runProjection } from '../projection';
import { conversionsOff, ownedView } from '../strategy/optimizerInput';
import type { Plan } from '../../schemas/plan';

pinDate();
afterAll(unpinDate);
beforeAll(() => setHighsLoader(nodeHighsLoader));

const OUT = process.env.RT_OUT ?? '/tmp/roundTripValue.json';
const ONLY = process.env.RT_ONLY?.split(',');
const WINDOWS = process.env.RT_WINDOWS === '1'; // also save raw and normalized policies

interface RtYear { age: number; locked: boolean; amount: number; earlyPenalty: number }
interface Row {
  id: string; lockAge: number | null; seconds: number;
  raw: number; norm: number; shipped: number;
  normLoss: number; roundTripCost: number; roundTripLeft: boolean;
  rtYears: RtYear[]; rtLocked: number; rtUnlocked: number;
  seasonedRaw: number | null; seasonedNorm: number | null;
  rawWindows?: unknown; normWindows?: unknown;
}
const rows: Row[] = [];

const withBasis = (p: Plan): Plan => ({
  ...p,
  portfolio: {
    ...p.portfolio,
    personA: { ...p.portfolio.personA, rothBasis: p.portfolio.personA.rothBasis ?? 0 },
    ...(p.portfolio.personB ? { personB: { ...p.portfolio.personB, rothBasis: p.portfolio.personB.rothBasis ?? 0 } } : {}),
  },
});

const scenarios = fullScenarios().filter((s) =>
  (s.tags.includes('owned') || s.tags.includes('export')) && (!ONLY || ONLY.includes(s.id)));

describe('round-trip value (v2 Max End)', { timeout: 3_600_000 }, () => {
  for (const sc of scenarios) {
    it(sc.id, () => {
      const plan = sc.plan();
      const t0 = performance.now();
      const r = maxEnd(plan);
      const searchPlan = conversionsOff(plan.conversion) ? ownedView(plan) : plan;
      const lockAge = earlyLockAge(plan) ?? null;
      const lock = lockAge != null ? { lockAge } : {};
      const raw = r.solve.best;
      const norm = canonicalize(searchPlan, raw.windows, lock, { maxEvaluations: 0 });
      const rtYears: RtYear[] = raw.proj.rows
        .filter((x) => x.rothConv > 1 && x.wdRth > 1)
        .map((x) => ({ age: x.ageA, locked: lockAge != null && x.ageA < lockAge, amount: Math.round(Math.min(x.rothConv, x.wdRth)), earlyPenalty: Math.round(x.earlyWdPenalty) }));
      const seasoned = rtYears.some((y) => y.locked)
        ? (() => {
          const p = withBasis(searchPlan);
          const a = runProjection(p, { policy: { windows: raw.windows, source: 'optimizer' } }).endTaxAdjustedReal;
          const b = runProjection(p, { policy: { windows: norm.windows, source: 'optimizer' } }).endTaxAdjustedReal;
          return { a, b };
        })()
        : null;
      const row: Row = {
        id: sc.id, lockAge, seconds: Math.round((performance.now() - t0) / 100) / 10,
        raw: Math.round(raw.score), norm: Math.round(norm.score), shipped: Math.round(r.score),
        normLoss: Math.round(raw.score - norm.score), roundTripCost: Math.round(norm.roundTripCost), roundTripLeft: norm.roundTripLeft,
        rtYears,
        rtLocked: rtYears.filter((y) => y.locked).reduce((s, y) => s + y.amount, 0),
        rtUnlocked: rtYears.filter((y) => !y.locked).reduce((s, y) => s + y.amount, 0),
        seasonedRaw: seasoned ? Math.round(seasoned.a) : null,
        seasonedNorm: seasoned ? Math.round(seasoned.b) : null,
        ...(WINDOWS ? { rawWindows: raw.windows, normWindows: norm.windows } : {}),
      };
      rows.push(row);
      writeFileSync(OUT, JSON.stringify(rows, null, 1));
      console.log(`${row.id}: rt ${rtYears.length}y (locked $${row.rtLocked}, unlocked $${row.rtUnlocked}) normLoss $${row.normLoss} rtCost $${row.roundTripCost} raw−shipped $${row.raw - row.shipped}`
        + (seasoned ? ` seasoned raw−norm $${Math.round(seasoned.a - seasoned.b)}` : ''));
    });
  }
});
