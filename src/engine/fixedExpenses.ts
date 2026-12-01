/** Locked expense rows (P7.0a, `expenseStreams[].fixedAmount`): when spending is set to a total of D
 *  dollars (Max Spending, the What-If spending slider), a locked row keeps its `annualAmount` and the
 *  other rows scale by `max(0, (D − locked) / unlocked)`. D stays total spending, locked rows included.
 *
 *  Callers keep their own arithmetic when no row is locked (`hasLockedExpense` false): `a × D / base`
 *  and `a × (D / base)` differ in the last ULP, so unlocked plans stay bit-identical at every site. */
import { fmtK } from '../lib/format';

interface Scalable { annualAmount: number; fixedAmount?: boolean }

export const hasLockedExpense = (streams: readonly Scalable[]): boolean => streams.some((e) => e.fixedAmount === true);

/** Annual amounts of the locked and the unlocked rows. */
export function expenseSplit(streams: readonly Scalable[]): { locked: number; unlocked: number } {
  let locked = 0, unlocked = 0;
  for (const e of streams) {
    if (e.fixedAmount === true) locked += e.annualAmount;
    else unlocked += e.annualAmount;
  }
  return { locked, unlocked };
}

/** True when every row with spending is locked: Max Spending has nothing to scale. */
export function nothingToScale(streams: readonly Scalable[]): boolean {
  const { locked, unlocked } = expenseSplit(streams);
  return locked > 0 && unlocked <= 0;
}

/** Factor on the unlocked rows that makes total spending `dollars` (0 below the locked total). */
export function unlockedFactor(streams: readonly Scalable[], dollars: number): number {
  const { locked, unlocked } = expenseSplit(streams);
  return unlocked > 0 ? Math.max(0, (dollars - locked) / unlocked) : 0;
}

/** Set total annual spending to `dollars`: locked rows keep their amount, the rest scale. */
export function scaleToTotal<T extends Scalable>(streams: readonly T[], dollars: number): T[] {
  const s = unlockedFactor(streams, dollars);
  return streams.map((e) => (e.fixedAmount === true ? e : { ...e, annualAmount: e.annualAmount * s }));
}

/** Max Spending result headline (P7.0a): "$X/yr total = $L locked + $Y adjusted"; null without locked rows.
 *  Below the locked total the adjusted rows are at 0 and the plan can't fund the locked rows in full. */
export function lockedSpendHeadline(streams: readonly Scalable[], total: number): string | null {
  const { locked } = expenseSplit(streams);
  if (locked <= 0) return null;
  const k = (n: number) => (n > 0 ? fmtK(n) : '$0');
  if (total < locked) return `${k(total)}/yr total, below the ${fmtK(locked)} locked (adjusted rows at $0)`;
  return `${k(total)}/yr total = ${fmtK(locked)} locked + ${k(total - locked)} adjusted`;
}
