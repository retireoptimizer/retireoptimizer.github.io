import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { optimizeCached } from '../__testutil__/optimizeCached';
import { engineTimeout, TEST_ENGINE } from '../__testutil__/testEngine';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import type { V2OptimizeResult } from '../optimizer2/result';
import { verifyResult } from './verifier/verify';
import { CORE_RATCHET_PARTS, runId, runsFor } from './scenarios';

/** Scorecard-core ratchet (redesign-plan §8.3, P5.3; replaces `optimizerAudit` on v2).
 *
 *  Runs v2 on one part of the core set (CORE_RATCHET_PARTS) and pins, per run, the independent
 *  verifier's result (default options, as the scorecard) and v2's certificate. A change may shrink a
 *  gap freely; growing one past the slack fails. v2 only: under v1 the suite is skipped.
 *
 *  After an intended optimizer improvement, re-record (own commit, with a table):
 *  `UPDATE_RATCHET=1 OPTIMIZER_ENGINE=v2 pnpm vitest run --project opt src/engine/__scorecard__/coreRatchet.<part>.test.ts`.
 *
 *  Known (2026-11-27, option (a)): the frozen verifier expands the policy from person A's
 *  retirement age, so a result converting before it is audited on a different base
 *  (`baseMatches: false`, pinned); and its audit can gain through round-trips and pre-59 pre-tax
 *  draws the contract forbids. The gap stays a consistent yardstick for the ratchet. */

interface Pin {
  /** Goal headline: end balance (Max End), spend (Max Spending), age (Earliest Retire). */
  headline: number;
  metric: number;
  /** Verifier. */
  gap: number;
  baseMatches: boolean;
  boundaryFeasible: boolean | null;
  /** null = −∞ (no floor policy funds the plan). */
  floorMargin: number | null;
  verifierInversions: number;
  /** v2 certificate. `seedSpread`, `lpBound` and `verifierInversions` are recorded, not asserted. */
  cert: { gapBound: number; inversions: number; floorMargin: number; seedSpread: number; lpBound: number | null };
}

/** Allowed growth of a dollar figure: 5 % of the pinned magnitude, at least $100 (as `optimizerAudit`). */
const slack = (x: number) => Math.max(100, 0.05 * Math.abs(x));
/** Max Spending headline tolerance (G2). */
const spendTol = (spend: number) => Math.max(500, 0.0025 * spend);
const INVERSION_SLACK = 2;

const round = (x: number) => Math.round(x);
const finite = (x: number) => (Number.isFinite(x) ? round(x) : null);

export function coreRatchetSuite(part: string, fileUrl: string): void {
  const ids = CORE_RATCHET_PARTS[part];
  if (!ids) throw new Error(`coreRatchet: unknown part ${part}`);
  const runs = runsFor('core').filter((r) => ids.includes(r.scenario.id));

  const file = path.join(path.dirname(new URL(fileUrl).pathname), `coreRatchet.${part}.baseline.json`);
  const update = process.env.UPDATE_RATCHET === '1';
  const baseline: Record<string, Pin> = !update && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const produced: Record<string, Pin> = {};

  describe.skipIf(TEST_ENGINE !== 'v2')(`scorecard-core ratchet (${part})`, () => {
    beforeAll(pinDate);
    afterAll(() => {
      unpinDate();
      if (update) {
        const sorted = Object.fromEntries(Object.entries(produced).sort(([a], [b]) => a.localeCompare(b)));
        fs.writeFileSync(file, JSON.stringify(sorted, null, 1) + '\n');
      }
    });

    it.each(runs.map((r) => [runId(r), r] as const))('%s', (name, run) => {
      const plan = run.scenario.plan();
      const r = optimizeCached(plan, run.goal) as V2OptimizeResult;
      const v = verifyResult(plan, r);
      const c = r.certificate;
      const headline = run.goal === 'max-sustainable-spending' ? r.recommendedAnnualSpend
        : run.goal === 'min-retirement-age' ? r.solvedRetirementAge : r.metric;
      expect(headline, 'goal headline').toBeTypeOf('number');

      const actual: Pin = {
        headline: run.goal === 'min-retirement-age' ? headline! : round(headline!),
        metric: round(r.metric),
        gap: round(v.gap),
        baseMatches: Math.abs(v.baseScore - r.metric) < 1,
        boundaryFeasible: v.boundary?.feasible ?? null,
        floorMargin: finite(v.floorMargin),
        verifierInversions: v.inversionsBefore,
        cert: {
          gapBound: round(c.gapBound), inversions: c.inversions, floorMargin: round(c.floorMargin),
          seedSpread: round(c.seedSpread), lpBound: c.lpBound != null ? round(c.lpBound) : null,
        },
      };
      produced[name] = actual;
      if (update) return;

      const pin = baseline[name];
      expect(pin, `no baseline for "${name}"; record with UPDATE_RATCHET=1`).toBeDefined();

      // Headline, one-sided.
      if (run.goal === 'max-sustainable-spending') {
        expect(actual.headline, 'spend fell').toBeGreaterThanOrEqual(pin.headline - spendTol(pin.headline));
      } else if (run.goal === 'min-retirement-age') {
        expect(actual.headline, 'age rose').toBeLessThanOrEqual(pin.headline);
        if (actual.headline === pin.headline) expect(actual.metric, 'end balance fell at the same age').toBeGreaterThanOrEqual(pin.metric - 100);
      } else {
        expect(actual.metric, 'end balance fell').toBeGreaterThanOrEqual(pin.metric - 100);
      }

      // Verifier: scores what v2 shipped (unless pinned otherwise), gap may only shrink, the boundary
      // may only close, and no floor policy beats the result (G5).
      if (pin.baseMatches) expect(actual.baseMatches, 'verifier base ≠ metric').toBe(true);
      expect(actual.gap, `verifier gap grew (pinned $${pin.gap})`).toBeLessThanOrEqual(pin.gap + slack(pin.gap));
      if (pin.boundaryFeasible === false) expect(actual.boundaryFeasible, 'goal now stops short (boundary feasible)').not.toBe(true);
      if (actual.floorMargin != null) expect(actual.floorMargin, 'floor beats the result').toBeLessThanOrEqual(0);

      // Certificate.
      expect(actual.cert.gapBound, `certificate gapBound grew (pinned $${pin.cert.gapBound})`).toBeLessThanOrEqual(pin.cert.gapBound + slack(pin.cert.gapBound));
      expect(actual.cert.inversions, `certificate inversions grew (pinned ${pin.cert.inversions})`).toBeLessThanOrEqual(pin.cert.inversions + INVERSION_SLACK);
      expect(actual.cert.floorMargin, `certificate floorMargin grew (pinned $${pin.cert.floorMargin})`)
        .toBeLessThanOrEqual(Math.max(pin.cert.floorMargin + slack(pin.cert.floorMargin), 0));
    }, engineTimeout(120_000));
  });
}
