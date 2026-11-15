/** LP model core (spec §5, milestone M2).
 *
 *  Exact pieces: balances and timing, RMD (fixed rate per pre-tax dollar), dividends and basis
 *  (fixed gain fraction), ordinary brackets with deduction absorption, flat-rate state tax with
 *  exemptions (CUSTOM / IL / CA), and the same-year cash balance. Taxable Social Security, LTCG
 *  tax, IRMAA, NIIT, the senior bonus, ACA and bracketed state tax (NY) enter as reference-row
 *  constants for now (`frozenKinds`); later steps model them exactly.
 *
 *  Nominal dollars throughout; the objective is the engine's `endTaxAdjustedReal`. */
import { FED_BRACKETS_MFJ, FED_BRACKETS_SINGLE } from '../../../taxConstants';
import { STATE_PROFILES } from '../../../stateTax';
import { LpBuilder, type Terms } from './lpText';
import type { FrozenKind, PlanConstants, YearConstants } from './constants';

export interface ModelOptions {
  /** Fix every decision to the reference's realized draws and conversion (fidelity, spec §8). */
  fixDecisions?: boolean;
  /** Allow unfunded spending (engine `shortfall`, P:1377-1382) at a heavy penalty. Default: on with
   *  `fixDecisions` (a run-out reference must still evaluate), off otherwise (infeasible = runs out). */
  allowShortfall?: boolean;
}

export interface BuiltModel {
  lp: LpBuilder;
  frozenKinds: FrozenKind[];
}

/** Variable names. Balances are indexed 0..N (start of year t); everything else 0..N-1. */
export const V = {
  T: (t: number) => `T_${t}`,
  B: (t: number) => `B_${t}`,
  Tr: (t: number) => `Tr_${t}`,
  R: (t: number) => `R_${t}`,
  wT: (t: number) => `wT_${t}`,
  wTr: (t: number) => `wTr_${t}`,
  wR: (t: number) => `wR_${t}`,
  cv: (t: number) => `cv_${t}`,
  u: (t: number) => `u_${t}`,
  x: (k: number, t: number) => `x${k}_${t}`,
  fed: (t: number) => `fed_${t}`,
  st: (t: number) => `st_${t}`,
  sur: (t: number) => `sur_${t}`,
  drift: (t: number) => `drift_${t}`,
  short: (t: number) => `short_${t}`,
  bEnd: 'bEnd',
};

/** Engine sub-dollar drift: a residual in (−1, 0) is neither swept nor a shortfall (P:1249, 1380).
 *  Allowed per year, penalized well above anything it could buy. */
const DRIFT_MAX = 1;
const DRIFT_PENALTY = 100;
const SHORTFALL_PENALTY = 1000;

export const fedBrackets = (fs: YearConstants['fs']) => (fs === 'MFJ' ? FED_BRACKETS_MFJ : FED_BRACKETS_SINGLE);

/** Per-year linear coefficients on the start-of-year taxable balance T_t. */
export function taxableCoefs(c: PlanConstants, y: YearConstants) {
  const ret = y.eitherRetired ? 1 : 0;
  const dist = c.distributePct * (c.divYield + c.exemptYield) * ret;
  return {
    ret,
    /** Cash paid out of the account (dividends + exempt interest × payout share). */
    dist,
    ordDiv: (1 - c.qualPct) * c.divYield * ret,
    qualDiv: c.qualPct * c.divYield * ret,
    annualDiv: c.divYield * ret,
    exemptInt: c.exemptYield * ret,
    /** Basis growth: dividends and exempt interest before the retirement gate, less payout (P:1127). */
    basisAdd: c.divYield + c.exemptYield - dist,
  };
}

export type StateMode = { kind: 'zero' } | { kind: 'flat'; rate: number } | { kind: 'frozen' };

export function stateMode(c: PlanConstants): StateMode {
  const p = STATE_PROFILES[c.state];
  if (!p) return { kind: 'zero' };
  if (p.brackets) return { kind: 'frozen' };
  const rate = c.state === 'CUSTOM' ? c.customStateRate : p.effectiveRate;
  return rate === 0 ? { kind: 'zero' } : { kind: 'flat', rate };
}

export function buildModel(c: PlanConstants, opts: ModelOptions = {}): BuiltModel {
  const lp = new LpBuilder();
  const N = c.years.length;
  const sm = stateMode(c);
  const frozen = new Set<FrozenKind>(['taxableSS', 'ltcgTax', 'irmaa', 'niit', 'seniorBonus', 'aca']);
  if (sm.kind === 'frozen') frozen.add('stateTax');
  const allowShort = opts.allowShortfall ?? !!opts.fixDecisions;

  for (let t = 0; t <= N; t++) {
    lp.addVar(V.T(t)); lp.addVar(V.B(t)); lp.addVar(V.Tr(t)); lp.addVar(V.R(t));
  }
  lp.fix(V.T(0), c.T0); lp.fix(V.B(0), c.B0); lp.fix(V.Tr(0), c.Tr0); lp.fix(V.R(0), c.R0);

  for (let t = 0; t < N; t++) {
    const y = c.years[t];
    const k = taxableCoefs(c, y);
    const [T, B, Tr, R] = [V.T(t), V.B(t), V.Tr(t), V.R(t)];
    const [wT, wTr, wR, cv] = [V.wT(t), V.wTr(t), V.wR(t), V.cv(t)];
    for (const n of [wT, wTr, wR, cv]) lp.addVar(n);
    const decide = y.eitherRetired && !opts.fixDecisions;
    if (!decide) {
      lp.fix(wT, y.ref.wT); lp.fix(wTr, y.ref.wTr); lp.fix(wR, y.ref.wR); lp.fix(cv, y.ref.cv);
    }
    lp.addVar(V.sur(t));
    lp.addVar(V.drift(t), 0, DRIFT_MAX);
    if (allowShort) lp.addVar(V.short(t));
    const gTn = 1 + y.gT - k.dist;

    // Same-year availability (P:897, 901-902).
    lp.addRow(`avT_${t}`, [[1, wT], [-gTn, T]], '<=', y.cTax);
    lp.addRow(`avTr_${t}`, [[1, wTr], [1, cv], [y.rmdK - (1 + y.gTr), Tr]], '<=', y.cTrad);
    lp.addRow(`avR_${t}`, [[1, wR], [-1, cv], [-(1 + y.gR), R]], '<=', y.cRoth);

    // Balances (P:1105-1127, surplus sweep P:1362-1367).
    lp.addRow(`balT_${t}`, [[1, V.T(t + 1)], [-gTn, T], [1, wT], [-1, V.sur(t)]], '=', y.cTax);
    lp.addRow(`balTr_${t}`, [[1, V.Tr(t + 1)], [-(1 + y.gTr - y.rmdK), Tr], [1, wTr], [1, cv]], '=', y.cTrad);
    lp.addRow(`balR_${t}`, [[1, V.R(t + 1)], [-(1 + y.gR), R], [1, wR], [-1, cv]], '=', y.cRoth);
    lp.addRow(`balB_${t}`, [[1, V.B(t + 1)], [-1, B], [-k.basisAdd, T], [1 - y.gf, wT], [-1, V.sur(t)]], '=', y.cTax);

    // Ordinary income = deduction absorbed + bracket fill (P:977, tax.ts:150-153).
    const brackets = fedBrackets(y.fs);
    lp.addVar(V.u(t), 0, y.stdD + y.frozen.seniorBonus);
    const fill: Terms = brackets.map(([top], b) => {
      const prev = b === 0 ? 0 : brackets[b - 1][0];
      const width = top === Infinity ? Infinity : (top - prev) * y.IF;
      return [1, lp.addVar(V.x(b, t), 0, width)] as const;
    });
    lp.addRow(`ord_${t}`, [...fill, [1, V.u(t)], [-1, wTr], [-1, cv], [-y.rmdK, Tr], [-k.ordDiv, T]], '=',
      y.frozen.taxableSS + y.otherTaxable);

    lp.addVar(V.fed(t));
    lp.addRow(`fed_${t}`, [[1, V.fed(t)], ...brackets.map(([, rate], b) => [-rate, V.x(b, t)] as const)], '=', y.frozen.ltcgTax);

    // State tax (stateTax.ts:135-178). Flat profiles: rate × max(0, gross − exemptions), convex.
    lp.addVar(V.st(t));
    if (sm.kind === 'zero') lp.fix(V.st(t), 0);
    else if (sm.kind === 'frozen') lp.fix(V.st(t), y.frozen.stateTax);
    else {
      const p = STATE_PROFILES[c.state];
      const r = sm.rate;
      // nonExemptOrdinary: streams + exempt interest × state share + ordinary dividends + gains.
      const terms: Array<readonly [number, string]> = [[1, V.st(t)]];
      let constIncome = y.otherNonExempt;
      const tCoef = k.exemptInt * c.exemptStatePct + k.ordDiv + k.qualDiv;
      terms.push([-r * tCoef, T], [-r * y.gf, wT]);
      if (!p.ssExempt) constIncome += y.nonExemptSS;
      if (!p.retirementExempt) {
        // retirementExemptionPerPerson is 0 for every flat profile, so the exclusion is a no-op here.
        terms.push([-r, wTr], [-r, cv], [-r * y.rmdK, Tr]);
        constIncome += y.pension;
      }
      const exemption = ((p.personalExemptionPerPerson * y.numPersons + p.over65ExemptionPerPerson * y.n65)
        + (y.numPersons >= 2 ? p.stdDeductionMFJ : p.stdDeductionSingle)) * y.IF;
      lp.addRow(`st_${t}`, terms, '>=', r * (constIncome - exemption));
    }

    // Cash (P:1243-1246): every inflow and draw pays spending and all taxes; the rest is swept.
    const surcharges = y.frozen.irmaa + y.frozen.niit + y.frozen.aca;
    lp.addRow(`cash_${t}`, [
      [1, wT], [1, wTr], [1, wR], [k.dist, T], [y.rmdK, Tr],
      [-1, V.fed(t)], [-1, V.st(t)], [-1, V.sur(t)], [1, V.drift(t)],
      ...(allowShort ? [[1, V.short(t)] as const] : []),
    ], '=', y.spend + surcharges - y.ss - y.otherGross);
  }

  // Objective (spec §5.4, P:1406): R + min(B, T) + (T − min)(1 − ltcgRate) + Tr(1 − ordRate), real.
  lp.addVar(V.bEnd);
  lp.addRow('bEndB', [[1, V.bEnd], [-1, V.B(N)]], '<=', 0);
  lp.addRow('bEndT', [[1, V.bEnd], [-1, V.T(N)]], '<=', 0);
  const d = 1 / c.IFlast;
  lp.setObjective('max', [
    [d, V.R(N)], [d * c.ltcgRate, V.bEnd], [d * (1 - c.ltcgRate), V.T(N)], [d * (1 - c.ordRate), V.Tr(N)],
    ...c.years.map((_, t) => [-DRIFT_PENALTY, V.drift(t)] as const),
    ...(allowShort ? c.years.map((_, t) => [-SHORTFALL_PENALTY, V.short(t)] as const) : []),
  ]);

  return { lp, frozenKinds: [...frozen] };
}

/** Engine score of the model's end state, without the drift penalty. */
export function modelScore(c: PlanConstants, val: (name: string) => number): number {
  const N = c.years.length;
  const T = val(V.T(N)), B = val(V.B(N)), Tr = val(V.Tr(N)), R = val(V.R(N));
  const basis = Math.min(B, T);
  return (R + basis + (T - basis) * (1 - c.ltcgRate) + Tr * (1 - c.ordRate)) / c.IFlast;
}
