/** "None" for Max Spending and Earliest Retire: the "Optimizer decides" search first. Its answer
 *  ships when it converts nothing (≤ `BASELINE_MIN_CONVERSION`): canonicalize folds the
 *  convert-then-draw-Roth years the owned search climbs through into pre-tax draws, a basin the
 *  conversion-free search alone misses. The two choices then ship the same answer. Otherwise the
 *  conversion-free search runs as before. (Max End shares its pipeline instead, `maxEnd.ts`.) */
import type { Plan } from '../../../schemas/plan';
import type { BlendWindow } from '../../blendPolicy';
import { runProjection, type ProjectionResult } from '../../projection';
import { BASELINE_MIN_CONVERSION } from './maxEnd';

interface Shipped { evalPlan: Plan; windows: BlendWindow[]; proj: ProjectionResult }

/** The owned answer `r` on the conversion-free plan (`plan`'s conversion settings, conversions
 *  stripped, re-projected), when it converts nothing and still meets the goal (`meets`); else null. */
export function conversionFree<R extends Shipped>(r: R, plan: Plan, meets: (p: ProjectionResult) => boolean): R | null {
  if (r.proj.lifetimeConversion > BASELINE_MIN_CONVERSION) return null;
  const evalPlan: Plan = { ...r.evalPlan, conversion: plan.conversion };
  const windows = r.windows.map((w) => ({ ...w, convAmt: undefined }));
  const proj = runProjection(evalPlan, { policy: { windows, source: 'optimizer' } });
  return meets(proj) ? { ...r, evalPlan, windows, proj } : null;
}
