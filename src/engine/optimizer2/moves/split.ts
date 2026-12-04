/** Window edits shared by the moves and the rate probe (lifted from the optimality audit). */
import type { BlendWindow } from '../../blendPolicy';

export type Bucket = 'roth' | 'taxable';
const BUCKET_KEY: Record<Bucket, 'pctRoth' | 'pctTaxable'> = { roth: 'pctRoth', taxable: 'pctTaxable' };

/** Shares are kept to 4 decimals so a policy round-trips through JSON unchanged. */
export const round4 = (x: number) => Math.max(0, Math.round(x * 10000) / 10000);

/** Move `share` of the withdrawal from `bucket` into pre-tax (negative share moves it back).
 *  Null when the bucket or pre-tax share would go negative or past 1. */
export function shiftSplit(w: BlendWindow, share: number, bucket: Bucket): BlendWindow | null {
  const k = BUCKET_KEY[bucket];
  const trad = w.pctTraditional + share;
  const other = w[k] - share;
  if (trad < -1e-9 || trad > 1 + 1e-9 || other < -1e-9) return null;
  return { ...w, pctTraditional: round4(trad), [k]: round4(other) };
}
