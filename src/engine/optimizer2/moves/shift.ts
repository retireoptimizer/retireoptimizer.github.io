/** Shift move (lifted from the optimality audit): move $δ of ordinary income from a year with a
 *  higher measured marginal rate to one with a lower rate, through a conversion or a pre-tax draw in
 *  each year (spending unchanged). Pairs are tried in order of rate difference, then age. */
import type { BlendWindow } from '../../blendPolicy';
import { measureRates } from '../rates';
import { shiftSplit } from './split';
import type { Search } from './search';

export const SHIFT_DELTAS = [20000, 5000, 1000];
/** Smallest rate difference worth a pair. */
const MIN_RATE_DIFF = 0.005;

export function runShifts(s: Search, maxDistance = Infinity): boolean {
  // Measuring the rates costs 2 projections per year; not started unless the budget covers it.
  if (s.remaining() < 2 * s.windows.length) return false;
  let improved = false;
  const rates = measureRates(s.windows, s.proj, s.firstAge, s.project);
  const n = s.windows.length;
  const pairs: Array<[number, number, number]> = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const rateI = rates.get(s.firstAge + i)?.down, rateJ = rates.get(s.firstAge + j)?.up;
      if (i === j || rateI === undefined || rateJ === undefined || Math.abs(i - j) > maxDistance) continue;
      const diff = rateI - rateJ;
      if (diff > MIN_RATE_DIFF) pairs.push([i, j, diff]);
    }
  }
  pairs.sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]);
  for (const [i, j] of pairs) {
    if (!s.budgetLeft()) break;
    const ageI = s.firstAge + i, ageJ = s.firstAge + j;
    const ri = s.row(ageI), rj = s.row(ageJ);
    if (!ri || !rj) continue;
    const wdI = ri.wdTax + ri.wdTrd + ri.wdRth;
    const wdJ = rj.wdTax + rj.wdTrd + rj.wdRth;
    const w = s.windows;
    for (const d of SHIFT_DELTAS) {
      const convI = s.owns(i) && (w[i].convAmt ?? 0) >= d ? { ...w[i], convAmt: (w[i].convAmt ?? 0) - d } : null;
      const convJ = s.owns(j) ? { ...w[j], convAmt: (w[j].convAmt ?? 0) + d } : null;
      const cands: Array<[BlendWindow | null, BlendWindow | null, string]> = [
        [convI, convJ, `$${d / 1000}K conversion from age ${ageI} to ${ageJ}`],
      ];
      for (const b of ['roth', 'taxable'] as const) {
        const drawI = wdI >= 1 ? shiftSplit(w[i], -(d * ri.inflationFactor) / wdI, b) : null;
        const drawJ = wdJ >= 1 ? shiftSplit(w[j], (d * rj.inflationFactor) / wdJ, b) : null;
        cands.push(
          [drawI, drawJ, `$${d / 1000}K pre-tax draw from age ${ageI} to ${ageJ} (via ${b})`],
          [drawI, convJ, `$${d / 1000}K pre-tax draw at age ${ageI} (via ${b}) to conversion at ${ageJ}`],
          [convI, drawJ, `$${d / 1000}K conversion at age ${ageI} to pre-tax draw at ${ageJ} (via ${b})`],
        );
      }
      let done = false;
      for (const [wi, wj, desc] of cands) {
        if (!wi || !wj) continue;
        const cand = w.map((x, k) => (k === i ? wi : k === j ? wj : x));
        if (s.tryAdopt(cand, 'shift', [ageI, ageJ], desc)) { done = true; break; }
      }
      if (done) { improved = true; break; }
    }
  }
  return improved;
}
