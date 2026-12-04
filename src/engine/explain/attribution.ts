// Conversion attribution: what set each year's optimizer-chosen Roth conversion, measured through the
// engine rather than inferred. Every year is probed with ±PROBE today's $ of conversion
// (`conversionOverrides`) and the cost change split by driver: federal bracket, the rest of federal tax
// (taxable Social Security, gains leaving the 0% band, the senior-deduction phase-out), state, NIIT, ACA
// premium, and the IRMAA that MAGI sets two years later. A year "binds" when the next dollar costs clearly
// more than the last one saved (a kink); the largest jump is the threshold that set the amount. The
// conversion notes for optimizer-owned plans are written from this (`attributedNote`), and the
// explanation audit (`audit/explanationAudit.ts`) checks the shown text against it.
import type { Plan } from '../../schemas/plan';
import { runProjection, type ProjectionResult, type ProjectionRow } from '../projection';
import { IRMAA_TIERS_MFJ, IRMAA_TIERS_SINGLE } from '../taxConstants';
import { fmtPerDollar as cents, fmtUSD } from '../../lib/format';
import { acaEdge, acaEdgeLabel, acaPremiumAt, acaYear } from './acaContext';

/** Probe size, today's $. */
export const PROBE = 1_000;
/** A next-dollar cost this much above the last-dollar saving (per $) is a kink: something binds. */
export const KINK = 0.03;
/** A non-bracket cost this large (per $) on the next converted dollar names the cost of a zero year. */
export const DOMINANT = 0.03;

export type Driver = 'bracket' | 'ss' | 'ltcg' | 'bonus' | 'state' | 'niit' | 'aca' | 'irmaa';
export const DRIVERS: Driver[] = ['bracket', 'ss', 'ltcg', 'bonus', 'state', 'niit', 'aca', 'irmaa'];
export type Costs = Record<Driver, number>;

/** What set this year's conversion. */
export type Measured =
  | { kind: 'binding'; driver: Driver; kink: number }
  | { kind: 'balance' }                          // the pre-tax balance ran out
  | { kind: 'interior' }                         // no threshold at this amount: a cross-year trade-off
  | { kind: 'zero-cost'; driver: Driver | null } // nothing converted; the largest non-bracket cost of converting (null: bracket only)
  | { kind: 'no-lever' };                        // nothing converted and nothing left to convert

export interface YearAttribution {
  age: number;
  /** Conversion, today's $. */
  conv: number;
  /** Cost per $ of the next converted dollar and of the last one, by driver (down: converting years only). */
  up: Costs;
  down: Costs | null;
  measured: Measured;
}

const zero = (): Costs => ({ bracket: 0, ss: 0, ltcg: 0, bonus: 0, state: 0, niit: 0, aca: 0, irmaa: 0 });
export const total = (c: Costs): number => DRIVERS.reduce((s, d) => s + c[d], 0);

/** Cost change per $ of conversion between two projections at year index i, by driver. `bracketRate` is
 *  the federal bracket the moved dollars fall in; federal tax beyond it is labelled by cause. */
function split(a: ProjectionResult, b: ProjectionResult, i: number, dConv: number, bracketRate: number): Costs {
  const c = zero();
  if (dConv <= 0) return c;
  const ra = a.rows[i], rb = b.rows[i], f = ra.inflationFactor;
  const per = (x: number) => x / f / dConv;
  c.bracket = bracketRate;
  const rest = per(rb.fedTax - ra.fedTax) - bracketRate;
  if (Math.abs(rest) > 0.005) {
    // Taxable SS moved when ordinary income moved by more than the conversion itself.
    if (rb.totalSS > 0 && Math.abs(per(rb.ordIncome - ra.ordIncome) - 1) > 0.05) c.ss = rest;
    else if (Math.abs(rb.seniorBonus - ra.seniorBonus) > 1) c.bonus = rest;
    else if (rb.ltcg + rb.qualifiedDiv > 1) c.ltcg = rest;
    else c.bracket += rest;
  }
  c.state = per(rb.stateTaxAmt - ra.stateTaxAmt);
  c.niit = per(rb.niit - ra.niit);
  c.aca = per(rb.acaPremium - ra.acaPremium);
  const a2 = a.rows[i + 2], b2 = b.rows[i + 2];
  if (a2 && b2) c.irmaa = (b2.irmaa - a2.irmaa) / a2.inflationFactor / dConv;
  return c;
}

/** One year. `ref` is the plan projected with its own conversions pinned (`conversionOverrides`). */
export function measureYear(plan: Plan, ref: ProjectionResult, i: number): YearAttribution {
  const row = ref.rows[i], f = row.inflationFactor;
  const at = (delta: number) => {
    const o = ref.rows.map((r) => r.rothConv);
    o[i] = Math.max(0, o[i] + delta * f);
    return runProjection(plan, { conversionOverrides: o });
  };
  const upP = at(PROBE);
  const dUp = (upP.rows[i].rothConv - row.rothConv) / f;
  const up = split(ref, upP, i, dUp, upP.rows[i].marginalRate);
  const conv = row.rothConv / f;
  let down: Costs | null = null;
  let measured: Measured;
  if (conv > 1) {
    const dnP = at(-Math.min(PROBE, conv));
    down = split(dnP, ref, i, (row.rothConv - dnP.rows[i].rothConv) / f, row.marginalRate);
    if (dUp < PROBE * 0.5) measured = { kind: 'balance' };
    else {
      const kinks = DRIVERS.map((d) => [d, up[d] - down![d]] as const).sort((x, y) => y[1] - x[1]);
      const kink = total(up) - total(down);
      measured = kink >= KINK && kinks[0][1] >= KINK / 2 ? { kind: 'binding', driver: kinks[0][0], kink } : { kind: 'interior' };
    }
  } else if (dUp < PROBE * 0.5) {
    measured = { kind: 'no-lever' };
  } else {
    const other = DRIVERS.filter((d) => d !== 'bracket' && d !== 'state').map((d) => [d, up[d]] as const).sort((x, y) => y[1] - x[1]);
    measured = { kind: 'zero-cost', driver: other[0][1] >= DOMINANT ? other[0][0] : null };
  }
  return { age: row.ageA, conv, up, down, measured };
}

/** Every retirement year of a plan whose conversions the optimizer set, by Person A's age. About two
 *  projections per year (~60 per plan). */
export function attributeYears(plan: Plan): Map<number, YearAttribution> {
  const out = new Map<number, YearAttribution>();
  const base = runProjection(plan);
  const ref = runProjection(plan, { conversionOverrides: base.rows.map((r) => r.rothConv) });
  ref.rows.forEach((r, i) => {
    if (r.ageA >= plan.personA.retirementAge) out.set(r.ageA, measureYear(plan, ref, i));
  });
  return out;
}

// ─── Note text ───────────────────────────────────────────────────────────────
// Each driver has one fixed phrase (DRIVER_PHRASE) so the audit can read back what the user sees.

export const DRIVER_PHRASE: Record<Driver, string> = {
  bracket: 'the federal bracket ends',
  ltcg: 'the 0% long-term gains band',
  ss: 'more Social Security would become taxable',
  bonus: 'the senior deduction phases out',
  state: 'state income tax steps up',
  niit: 'the net investment income tax',
  aca: 'ACA',
  irmaa: 'Medicare IRMAA tier',
};
export const BALANCE_PHRASE = 'the remaining pre-tax balance';
export const INTERIOR_PHRASE = 'No tax threshold sits at this amount';

/** The IRMAA threshold above this year's income (the tier it sets two years later). */
function irmaaThreshold(rows: ProjectionRow[], i: number): { limit: number; gap: number; age: number } | null {
  const r = rows[i], r2 = rows[i + 2];
  if (!r2) return null;
  const magi = r.magi + r.exemptInterest;
  const tiers = r2.filingStatus === 'MFJ' ? IRMAA_TIERS_MFJ : IRMAA_TIERS_SINGLE;
  for (const t of tiers) {
    const limit = t.magiTop * r2.inflationFactor;
    if (magi < limit) return { limit, gap: limit - magi, age: r2.ageA };
  }
  return null;
}

function bindingPhrase(plan: Plan, rows: ProjectionRow[], i: number, a: YearAttribution & { measured: { kind: 'binding' } }): string {
  const d = a.measured.driver;
  switch (d) {
    case 'bracket':
      return `${DRIVER_PHRASE.bracket}: the last dollar was taxed at ${Math.round((a.down?.bracket ?? 0) * 100)}%, the next would be taxed at ${Math.round(a.up.bracket * 100)}%`;
    case 'ltcg':
      return `ordinary income fills ${DRIVER_PHRASE.ltcg}: one more dollar would push that much of your capital gains and qualified dividends from 0% into the 15% rate`;
    case 'ss':
      return `${DRIVER_PHRASE.ss}: each extra dollar of income makes up to 85¢ more of benefits taxable`;
    case 'bonus':
      return `${DRIVER_PHRASE.bonus}: each extra dollar of income reduces the deduction`;
    case 'state':
      return `${DRIVER_PHRASE.state}`;
    case 'niit':
      return `${DRIVER_PHRASE.niit} (3.8%) starts`;
    case 'irmaa': {
      const t = irmaaThreshold(rows, i);
      return t
        ? `the next ${DRIVER_PHRASE.irmaa} begins: income is ${fmtUSD(t.gap)} below the ${fmtUSD(t.limit)} threshold that sets the Medicare premium at age ${t.age}`
        : `the next ${DRIVER_PHRASE.irmaa} begins (income now sets the Medicare premium two years later)`;
    }
    case 'aca': {
      const y = acaYear(plan, rows[i]);
      const e = y ? acaEdge(y) : null;
      if (y && e) {
        const over = acaPremiumAt(plan, y, e.limit + 1, rows[i].inflationFactor);
        return `${DRIVER_PHRASE.aca} premiums jump: income is ${fmtUSD(e.gap)} below ${acaEdgeLabel(e.kind, e.limit)}, and one more dollar would raise the premium from ${fmtUSD(y.premium)} to ${fmtUSD(over)}`;
      }
      return `${DRIVER_PHRASE.aca} premiums rise faster with each extra dollar of income`;
    }
  }
}

/** The conversion note for one year of an optimizer-owned plan, written from what set it. `nominalConv`
 *  is the row's conversion (the notes quote nominal dollars, as the rest of the Projections table). */
export function attributedNote(plan: Plan, rows: ProjectionRow[], i: number, a: YearAttribution): string {
  const row = rows[i];
  const conv = fmtUSD(row.rothConv);
  const nextLast = a.down ? ` The next dollar would cost about ${cents(total(a.up))} in tax and premiums; the last one converted cost ${cents(total(a.down))}.` : '';
  const m = a.measured;
  switch (m.kind) {
    case 'binding':
      return `Age ${a.age} — the optimizer converted ${conv} and stopped where ${bindingPhrase(plan, rows, i, { ...a, measured: m })}.${nextLast}`;
    case 'balance':
      return `Age ${a.age} — the optimizer converted ${conv}, ${BALANCE_PHRASE}.`;
    case 'interior':
      return `Age ${a.age} — the optimizer converted ${conv}. ${INTERIOR_PHRASE}: the next dollar would cost about ${cents(total(a.up))} and the last one cost ${cents(total(a.down!))}, ` +
        `so the amount balances this year's tax against what the money would cost to withdraw later.`;
    case 'zero-cost': {
      const rate = cents(total(a.up));
      if (m.driver === 'aca') {
        const y = acaYear(plan, row);
        if (y?.zone === 'medicaid') {
          return `Age ${a.age} — no Roth conversion. The household is on ${DRIVER_PHRASE.aca} coverage and its income of ${fmtUSD(y.magi)} is inside the Medicaid range (under 133% FPL, ${fmtUSD(y.medicaidTop)}), so the premium is $0; ` +
            `converting more than ${fmtUSD(Math.max(0, y.medicaidTop - y.magi))} would start a premium of about ${fmtUSD(acaPremiumAt(plan, y, y.medicaidTop + 1, row.inflationFactor))}.`;
        }
      }
      const why = m.driver ? `, ${cents(a.up[m.driver])} of it because ${zeroPhrase(m.driver)}` : '';
      return `Age ${a.age} — no Roth conversion. Converting here would cost about ${rate} per dollar${why}; the optimizer found no gain in converting this year.`;
    }
    case 'no-lever':
      return `Age ${a.age} — no Roth conversion: nothing is left in pre-tax accounts to convert.`;
  }
}

function zeroPhrase(d: Driver): string {
  switch (d) {
    case 'ss': return `${DRIVER_PHRASE.ss}`;
    case 'ltcg': return `income would push gains out of ${DRIVER_PHRASE.ltcg}`;
    case 'bonus': return `${DRIVER_PHRASE.bonus}`;
    case 'niit': return `${DRIVER_PHRASE.niit} applies`;
    case 'aca': return `${DRIVER_PHRASE.aca} premiums rise with income`;
    case 'irmaa': return `it would reach the next ${DRIVER_PHRASE.irmaa}`;
    case 'state': return `${DRIVER_PHRASE.state}`;
    case 'bracket': return `${DRIVER_PHRASE.bracket}`;
  }
}
