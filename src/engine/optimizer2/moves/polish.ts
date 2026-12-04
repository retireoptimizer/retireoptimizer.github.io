/** Polish move (lifted from the optimality audit): fine single-year steps on the conversion and on
 *  the withdrawal split (pre-tax vs Roth / taxable, and taxable vs Roth with pre-tax fixed). */
import { round4, shiftSplit } from './split';
import type { Search } from './search';

export const CONV_STEPS = [-20000, -5000, -1000, 1000, 5000, 20000];
export const SPLIT_STEPS = [-0.1, -0.03, -0.01, 0.01, 0.03, 0.1];

export function runPolish(s: Search): boolean {
  let improved = false;
  for (let i = 0; i < s.windows.length && s.budgetLeft(); i++) {
    const age = s.firstAge + i;
    if (s.owns(i)) {
      for (const d of CONV_STEPS) {
        const c = (s.windows[i].convAmt ?? 0) + d;
        if (c < 0) continue;
        if (s.tryAdopt(s.withWindow(i, { ...s.windows[i], convAmt: c }), 'polish', [age], `age ${age}: conversion ${d > 0 ? '+' : ''}$${d / 1000}K`)) improved = true;
      }
    }
    for (const st of SPLIT_STEPS) {
      for (const b of ['roth', 'taxable'] as const) {
        const w = shiftSplit(s.windows[i], st, b);
        if (w && s.tryAdopt(s.withWindow(i, w), 'polish', [age], `age ${age}: pre-tax share ${st > 0 ? '+' : ''}${Math.round(st * 100)}pt vs ${b}`)) improved = true;
      }
      const w = s.windows[i];
      const tax = w.pctTaxable + st, roth = w.pctRoth - st;
      if (tax >= 0 && roth >= 0 && tax <= 1 &&
        s.tryAdopt(s.withWindow(i, { ...w, pctTaxable: round4(tax), pctRoth: round4(roth) }), 'polish', [age], `age ${age}: taxable share ${st > 0 ? '+' : ''}${Math.round(st * 100)}pt vs roth`)) improved = true;
    }
  }
  return improved;
}
