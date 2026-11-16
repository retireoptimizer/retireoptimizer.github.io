/** Measured marginal cost of ordinary income per decision year (redesign P3.2). Lifted from the
 *  optimality audit (`audit/optimalityAudit.ts` measureRates / bracketInversions; the audit keeps
 *  its copy, the verifier its frozen one). Change from the audit: years are indexed from the first
 *  decision year (core/years.ts), not Person A's retirement age.
 *
 *  row.marginalRate is only the bracket rate. It misses the Social Security torpedo (each $1 can
 *  make $0.85 more of benefits taxable), ordinary income pushing gains out of the 0% LTCG band, the
 *  ACA subsidy taper and IRMAA. A probe of RATE_PROBE today's $ measures all of them:
 *  Δ(federal + state + ACA premium in the year, IRMAA two years later) / RATE_PROBE. The probe uses
 *  the year's conversion when the policy owns it, else a pre-tax draw displacing Roth, then
 *  taxable. A direction with no lever is left undefined. */
import type { BlendWindow } from '../blendPolicy';
import type { ProjectionResult } from '../projection';
import { shiftSplit } from './moves/split';

/** Size of the probe (today's $). */
export const RATE_PROBE = 1000;

/** Marginal cost of ordinary income in one year, measured both ways. At a kink they differ: a year
 *  filled exactly to the 12% top costs 22% on the next dollar (up) but saves only 12% on the last
 *  one (down). Shifting income from i to j pays when down(i) > up(j). */
export interface MarginalRates { up?: number; down?: number }

export type Project = (windows: BlendWindow[]) => ProjectionResult;

const rowAt = (p: ProjectionResult, age: number) => p.rows.find((r) => r.ageA === age);

/** Cost attributed to `age`: that year's federal + state + ACA premium and the IRMAA its MAGI
 *  sets two years later, today's $. */
function cost(p: ProjectionResult, age: number): number {
  const r = rowAt(p, age), r2 = rowAt(p, age + 2);
  return (r ? (r.fedTax + r.stateTaxAmt + r.acaPremium) / r.inflationFactor : 0) + (r2 ? r2.irmaa / r2.inflationFactor : 0);
}

/** Rates per decision year; `windows[i]` is the window for age `firstAge + i`. Costs 2 projections per year. */
export function measureRates(windows: BlendWindow[], proj: ProjectionResult, firstAge: number, project: Project): Map<number, MarginalRates> {
  const rates = new Map<number, MarginalRates>();
  for (let i = 0; i < windows.length; i++) {
    const age = firstAge + i;
    const r = rowAt(proj, age);
    if (!r) continue;
    const base = cost(proj, age);
    const w = windows[i];
    const wd = r.wdTax + r.wdTrd + r.wdRth;
    const share = wd >= 1 ? (RATE_PROBE * r.inflationFactor) / wd : 0;
    const lever = (sign: 1 | -1): BlendWindow | null => {
      if (w.convAmt != null && (sign > 0 ? r.begTraditional >= RATE_PROBE * r.inflationFactor : w.convAmt >= RATE_PROBE)) {
        return { ...w, convAmt: w.convAmt + sign * RATE_PROBE };
      }
      return wd >= 1 ? shiftSplit(w, sign * share, 'roth') ?? shiftSplit(w, sign * share, 'taxable') : null;
    };
    const m: MarginalRates = {};
    for (const sign of [1, -1] as const) {
      const probe = lever(sign);
      if (!probe) continue;
      const p = project(windows.map((x, j) => (j === i ? probe : x)));
      const rate = (sign * (cost(p, age) - base)) / RATE_PROBE;
      if (sign > 0) m.up = rate; else m.down = rate;
    }
    rates.set(age, m);
  }
  return rates;
}

/** A pair of years where taking ordinary income out of `high` saves more than putting it into
 *  `low` costs. */
export interface BracketInversion { highAge: number; highRate: number; lowAge: number; lowRate: number }

/** down(high) > up(low) + tolerance, one entry per high year with its cheapest partner. Ignores
 *  growth, so on plans with returns an inversion can be justified. */
export function bracketInversions(rates: Map<number, MarginalRates>, tolerance = 0.01): BracketInversion[] {
  const out: BracketInversion[] = [];
  for (const [highAge, h] of rates) {
    if (h.down === undefined) continue;
    let low: [number, number] | null = null;
    for (const [age, l] of rates) {
      if (age === highAge || l.up === undefined) continue;
      if (l.up < h.down - tolerance && (!low || l.up < low[1])) low = [age, l.up];
    }
    if (low) out.push({ highAge, highRate: h.down, lowAge: low[0], lowRate: low[1] });
  }
  return out;
}
