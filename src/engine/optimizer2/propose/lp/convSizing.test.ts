/** Mode-owned bracket-fill sizing (P3.5): the probed headroom reproduces the engine's conversion at
 *  the reference and predicts it, to first order, from the year's moved draws. */
import { describe, expect, it } from 'vitest';
import type { BlendWindow } from '../../../blendPolicy';
import { pinDate } from '../../../__regression__/snapshotUtil';
import { fullScenarios } from '../../../__scorecard__/scenarios';
import { optimizerInput } from '../../../strategy/optimizerInput';
import { runProjection } from '../../../projection';
import { expandPerYear } from '../../core/years';
import { extractConstants } from './constants';
import { bracketFillSizing, type ConvSizing } from './convSizing';
import { crudeReference } from './passes';

pinDate();

const byId = Object.fromEntries(fullScenarios().map((s) => [s.id, s]));

describe('bracketFillSizing', () => {
  it('is null for plans whose conversions are not sized by bracket-fill', () => {
    for (const id of ['A', 'G-owned']) {
      const plan = optimizerInput(byId[id].plan());
      const policy = crudeReference(plan);
      const proj = runProjection(plan, { policy });
      expect(bracketFillSizing(plan, policy, proj, extractConstants(plan, proj)).every((s) => s === null)).toBe(true);
    }
  });

  it('G: H = the engine conversion at the reference, and predicts it from moved draws', () => {
    const plan = optimizerInput(byId.G.plan());
    expect(plan.conversion.mode).toBe('bracket-fill');
    // A per-year 50/50 taxable / pre-tax reference, so every window year has room in both directions.
    const policy = { windows: expandPerYear(plan, crudeReference(plan)).map((w) => ({ ...w, pctTaxable: 0.5, pctTraditional: 0.5, pctRoth: 0 })), source: 'optimizer' as const };
    const proj = runProjection(plan, { policy });
    const sz = bracketFillSizing(plan, policy, proj, extractConstants(plan, proj));
    const open = sz.map((s, t) => [s, t] as const).filter((x): x is [ConvSizing, number] => !!x[0] && !x[0].capped && proj.rows[x[1]].rothConv > 1);
    expect(open.length).toBeGreaterThanOrEqual(5);
    let checked = 0;
    for (const [s, t] of open) {
      const r = proj.rows[t];
      expect(s.H).toBeCloseTo(r.rothConv, 1);
      expect([s.cTr, s.cR]).toEqual([-1, -1]);
      // Move 5% of the year's split from taxable to pre-tax: the conversion follows the draws, to
      // first order within the piece (balances at the year's start are unchanged).
      const ws: BlendWindow[] = policy.windows.map((w) => (w.fromAge === r.ageA ? { ...w, pctTaxable: 0.45, pctTraditional: 0.55 } : w));
      const m = runProjection(plan, { policy: { windows: ws, source: 'optimizer' } }).rows[t];
      if (m.rothConv <= 1) continue;
      const pred = s.H + s.cT * (m.wdTax - r.wdTax) + s.cTr * (m.wdTrd - r.wdTrd) + s.cR * (m.wdRth - r.wdRth);
      expect(Math.abs(m.rothConv - pred)).toBeLessThanOrEqual(Math.max(50, 0.01 * m.rothConv));
      checked++;
    }
    expect(checked).toBeGreaterThanOrEqual(3);
  });
});
