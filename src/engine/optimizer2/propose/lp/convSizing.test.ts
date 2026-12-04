/** Mode-owned bracket-fill sizing (P3.5): the measured headroom reproduces the engine's conversion
 *  at the reference split and predicts it, to first order, at a moved split. */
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

  it('G: H = the engine conversion at the realized split, and predicts a moved split', () => {
    const plan = optimizerInput(byId.G.plan());
    expect(plan.conversion.mode).toBe('bracket-fill');
    // A per-year 50/50 taxable / pre-tax reference, so every window year has room in both directions.
    const policy = { windows: expandPerYear(plan, crudeReference(plan)).map((w) => ({ ...w, pctTaxable: 0.5, pctTraditional: 0.5, pctRoth: 0 })), source: 'optimizer' as const };
    const proj = runProjection(plan, { policy });
    const sz = bracketFillSizing(plan, policy, proj, extractConstants(plan, proj));
    const open = sz.map((s, t) => [s, t] as const).filter((x): x is [ConvSizing, number] => !!x[0] && x[0] !== 'fixed' && proj.rows[x[1]].rothConv > 1);
    expect(open.length).toBeGreaterThanOrEqual(5);
    let checked = 0;
    for (const [s, t] of open) {
      const at = (pT: number, pTr: number, pR: number) => {
        const ws: BlendWindow[] = policy.windows.map((w) => (w.fromAge === proj.rows[t].ageA ? { ...w, pctTaxable: pT, pctTraditional: pTr, pctRoth: pR } : w));
        return runProjection(plan, { policy: { windows: ws, source: 'optimizer' } }).rows[t].rothConv;
      };
      expect(s.H).toBeCloseTo(at(s.pT, s.pTr, s.pR), 2);
      if (s.pT < 0.1) continue;
      // Move 5% of the split from taxable to pre-tax: first order within the piece.
      const pred = Math.max(0, s.H + 0.05 * s.hTr);
      const got = at(s.pT - 0.05, s.pTr + 0.05, s.pR);
      expect(Math.abs(got - pred)).toBeLessThanOrEqual(Math.max(50, 0.01 * got));
      checked++;
    }
    expect(checked).toBeGreaterThanOrEqual(3);
  });
});
