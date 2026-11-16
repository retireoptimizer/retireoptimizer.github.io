/** Jump move (P3.2, not in the audit): set one year's withdrawal split to each point of a coarse
 *  grid, conversion unchanged. Polish steps the split by at most 10 points; the engine's response
 *  to a year's split is not smooth where the plan's conversion mode sizes conversions from the
 *  draws (bracket-fill, P:713-790), so a better split can sit across a ridge polish cannot climb.
 *  This is v1's per-year coordinate grid as a move. */
import { round4 } from './split';
import type { Search } from './search';

/** Grid step of a jump (quarters: 15 splits per year). */
export const JUMP_STEP = 1 / 4;

const splits = (() => {
  const n = Math.round(1 / JUMP_STEP);
  const out: Array<{ pctTaxable: number; pctTraditional: number; pctRoth: number }> = [];
  for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) out.push({ pctTaxable: a / n, pctTraditional: b / n, pctRoth: round4((n - a - b) / n) });
  return out;
})();

export function runJumps(s: Search): boolean {
  let improved = false;
  for (let i = 0; i < s.windows.length && s.budgetLeft(); i++) {
    const age = s.firstAge + i;
    for (const sp of splits) {
      const w = s.windows[i];
      if (w.pctTaxable === sp.pctTaxable && w.pctTraditional === sp.pctTraditional && w.pctRoth === sp.pctRoth) continue;
      if (s.tryAdopt(s.withWindow(i, { ...w, ...sp }), 'jump', [age],
        `age ${age}: split ${sp.pctTaxable}/${sp.pctTraditional}/${sp.pctRoth}`)) improved = true;
    }
  }
  return improved;
}
