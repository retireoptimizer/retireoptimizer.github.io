import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { auditStoredRuns, faithful } from '../__scorecard__/explainAuditRuns';
import type { RunAudit } from './explanationAudit';

/** Explanation gate (session 27): on every stored full-scorecard result that rebuilds faithfully, the
 *  conversion note the app shows names what was measured to set the conversion, and no rationale or
 *  insight statement is contradicted by the plan. Opt tier (~10 s; reads the stored results, no optimizer
 *  runs). Report with examples: `HEAVY=1 pnpm vitest run src/engine/__study__/explanationAudit.test.ts`.
 *
 *  The notes and this audit share the measurement (`explain/attribution.ts`), so a pass proves the shown
 *  text and its wiring, not the measurement; `explanationAudit.test.ts` pins the measurement on a plan
 *  whose drivers are known. */

/** Judged runs per engine (optimizer-owned, rebuilt faithfully) at 2026-12-04: v1 66, v2 80. A drop means
 *  the stored results stopped reproducing (projection change) and the gate is covering less.
 *  2026-12-16 (law-year PS.7, state-tax rules): v1 60 → 32; v1 is not re-scored (deleted in P7.3), so its
 *  floor drops to 30. v2 was re-scored on the new rules and keeps 75. */
const MIN_JUDGED = { v1: 30, v2: 75 } as const;

let audits: RunAudit[] = [];
beforeAll(() => {
  pinDate();
  audits = auditStoredRuns().filter(faithful);
}, 300_000);
afterAll(unpinDate);

const bad = (pred: (a: RunAudit) => string[]) => audits.flatMap((a) => pred(a).map((x) => `${a.engine} ${a.runId}: ${x}`));

describe('explanations match the measured drivers', () => {
  it('coverage holds', () => {
    for (const engine of ['v1', 'v2'] as const) {
      expect(audits.filter((a) => a.engine === engine && a.owned).length).toBeGreaterThanOrEqual(MIN_JUDGED[engine]);
    }
  });

  it('no note names a wrong driver, overclaims, or leaves a measured driver unnamed', () => {
    const wrong = bad((a) => a.years.filter((y) => y.verdict === 'wrong-driver' || y.verdict === 'overclaim' || y.verdict === 'missed')
      .map((y) => `age ${y.age} ${y.verdict} (measured ${JSON.stringify(y.measured)}): ${y.note}`));
    expect(wrong.slice(0, 10)).toEqual([]);
  });

  it('no rationale or insight statement is contradicted by the plan', () => {
    expect(bad((a) => a.textIssues).slice(0, 10)).toEqual([]);
  });
});
