import type { ConversionParams } from '../schemas/plan';

export interface ConversionInputs {
  params: ConversionParams;
  ageA: number;
  retired: boolean;
  inflationFactor: number;
  traditionalBalance: number;
}

/** Fixed-amount conversion for this year (manual schedule or auto-window), floored at 0 and capped
 *  at the Trad balance. Bracket-fill is sized against the year's actual income inside the
 *  projection's gross-up loop (`bracketFillYear` + `fillConversion`), so it returns 0 here. */
export function rothConversion(inp: ConversionInputs): number {
  const { params, ageA, retired, inflationFactor, traditionalBalance } = inp;
  if (params.mode === 'off') return 0;
  if (traditionalBalance <= 0) return 0;

  if (params.mode === 'manual') {
    const todaysDollars = params.manualSchedule[String(ageA)] ?? 0;
    return Math.min(traditionalBalance, todaysDollars * inflationFactor);
  }

  if (!retired) return 0;
  if (ageA < params.startAge || ageA > params.endAge) return 0;

  if (params.mode === 'auto-window') {
    return Math.min(traditionalBalance, params.autoAmount * inflationFactor);
  }

  return 0;
}

/** The plan's bracket-fill mode sizes this year's conversion. */
export function bracketFillYear(params: ConversionParams, ageA: number, retired: boolean): boolean {
  return params.mode === 'bracket-fill' && retired && ageA >= params.startAge && ageA <= params.endAge;
}

/**
 * Bracket-fill sizing (docs/conversion-cap/design.md §6.1): the largest conversion c in [0, maxConv]
 * whose year ends with taxable ordinary income at or under `ceiling` (nominal). `taxableOrdinaryAt(c)`
 * is the year's taxable ordinary income with conversion c and the year's draws; it is nondecreasing
 * and piecewise linear in c (slope 1, or up to 1.85 across the §86 SS bands, plus the senior-bonus
 * phase-out), so false position (Illinois) lands on the crossing in a few steps. Without SS or bonus
 * effects the slope is exactly 1 and the first guess is the answer. Floored to the cent, on the
 * feasible side: the result never sits a femtocent past the boundary.
 */
export function fillConversion(taxableOrdinaryAt: (c: number) => number, ceiling: number, maxConv: number): number {
  if (maxConv <= 0) return 0;
  const f0 = taxableOrdinaryAt(0) - ceiling;
  if (f0 >= 0) return 0;
  // Slope ≥ 1 wherever income is past the HSA deduction, so the crossing is usually at or before
  // c = −f0; above the deduction's flat part it can sit later, and the bracket then widens to maxConv.
  let a = 0, fa = f0;
  let b = Math.min(maxConv, -f0), fb = taxableOrdinaryAt(b) - ceiling;
  if (fb <= 0) {
    if (b === maxConv) return maxConv;
    if (fb > -0.005) return Math.floor(b * 100) / 100;
    a = b; fa = fb;
    b = maxConv; fb = taxableOrdinaryAt(b) - ceiling;
    if (fb <= 0) return maxConv;
  }
  let side = 0;
  for (let k = 0; k < 60 && b - a > 0.005; k++) {
    const c = b - fb * (b - a) / (fb - fa);
    const fc = taxableOrdinaryAt(c) - ceiling;
    if (fc <= 0 && fc > -0.005) return Math.floor(c * 100) / 100;
    if (fc > 0) { b = c; fb = fc; if (side === 1) fa /= 2; side = 1; }
    else { a = c; fa = fc; if (side === -1) fb /= 2; side = -1; }
  }
  return Math.floor(a * 100) / 100;
}
