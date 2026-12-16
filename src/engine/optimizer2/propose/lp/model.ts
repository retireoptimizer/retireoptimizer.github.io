/** LP / MILP model (spec §5; milestones M2 + M3).
 *
 *  Exact: balances and timing, RMD (fixed rate per pre-tax dollar), dividends and basis (fixed gain
 *  fraction), ordinary brackets with deduction absorption, taxable Social Security (§86 segments),
 *  LTCG stacking bands, IRMAA tiers on the two-year lookback, state tax (flat and bracketed
 *  profiles), NIIT and the OBBBA senior bonus (one binary per year each, P2.4), the ACA premium
 *  after APTC (P3.5), and the same-year cash balance. Unmodeled
 *  plan features enter as per-year residuals from the reference (`YearConstants.resid`, D8).
 *
 *  Non-convex pieces use binaries only where the minimizer would otherwise fill out of order, and
 *  only in years the year's income bound can reach. Nominal dollars throughout; the objective is
 *  the engine's `endTaxAdjustedReal`. */
import { law } from '../../../law';
import { NIIT_RATE, NIIT_THRESHOLD_MFJ, NIIT_THRESHOLD_SINGLE, SENIOR_BONUS_PHASEOUT_START_MFJ, SENIOR_BONUS_PHASEOUT_START_SINGLE } from '../../../law/statutory';
import { taxableSocialSecurity } from '../../../tax';
import { stateProfile } from '../../../stateTax';
import { stateRowAmounts } from '../../../law/state';
import { ACA_MAGI_FLOOR } from '../../../aca';
import { LpBuilder, type Terms } from './lpText';
import type { FrozenKind, PlanConstants, YearConstants } from './constants';
import type { ConvSizing } from './convSizing';

export interface ModelOptions {
  /** Fix every decision to the reference's realized draws and conversion (fidelity, spec §8). The
   *  year's unfunded cash (engine drift or shortfall) is fixed too, so the year is fully determined:
   *  with a penalized slack instead, the model would overpay a convex tax row early to avoid
   *  needing it later. Free mode: infeasible = the plan runs out. */
  fixDecisions?: boolean;
  /** Fix each year's conversion to the reference's (mode-owned conversions: the plan's own mode
   *  sizes them, so they are a frozen constant refreshed by every linearization pass). */
  fixConversions?: boolean;
  /** Mode-owned bracket-fill (P3.5): per year, the plan's sizing linearized at the reference
   *  (`bracketFillSizing`). A year with a sizing gets cv = clamp(H(draws, balances)) in place of the
   *  frozen conversion; null years stay frozen under `fixConversions`. */
  convSizing?: Array<ConvSizing | null>;
  /** Max Spending (P4.1, spec §5.5): every year's spending times a free multiplier m ∈ [mLb, mUb]
   *  of the reference's (column `S` = m·SPEND_REF), maximized subject to the end value ≥ `legacy`
   *  ($ real, the engine's `endTaxAdjustedReal`). Absent: spending is the reference's constant and
   *  the LP text is unchanged. */
  spend?: { mLb: number; mUb: number; legacy: number };
  /** Earliest Retire (P4.2): no pre-tax draw (wTr = 0) in decision years before this Person A age.
   *  RMDs and conversions are unaffected. Absent: the LP text is unchanged. */
  lockAge?: number;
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
  /** Deduction left over after ordinary income, taken off gains; its binary (1 = ordinary income
   *  passes the deduction, so none is left). */
  ug: (t: number) => `ug_${t}`,
  ugOff: (t: number) => `ugz0_${t}`,
  x: (k: number, t: number) => `x${k}_${t}`,
  tSS: (t: number) => `tSS_${t}`,
  ssSeg: (j: number, t: number) => `ssd${j}_${t}`,
  ssOrd: (j: number, t: number) => `ssz${j}_${t}`,
  lt: (band: number, t: number) => `lt${band}_${t}`,
  ltFull: (band: number, t: number) => `ltz${band}_${t}`,
  irmaa: (t: number) => `irmaa_${t}`,
  irmaaTier: (j: number, t: number) => `irz${j}_${t}`,
  niit: (t: number) => `niit_${t}`,
  niitBranch: (t: number) => `niz0_${t}`,
  sb: (t: number) => `sb_${t}`,
  sbOut: (t: number) => `sbz0_${t}`,
  aca: (t: number) => `aca_${t}`,
  acaSeg: (j: number, t: number) => `acd${j}_${t}`,
  /** ACA MAGI has passed breakpoint j (cumulative, like `irz`). */
  acaBp: (j: number, t: number) => `acz${j}_${t}`,
  acaBand: (j: number, t: number) => `acp${j}_${t}`,
  /** Mode-owned bracket-fill: the sizing's headroom H, H > 0, H > the pre-tax cap. */
  cvH: (t: number) => `cvh_${t}`,
  cvOn: (t: number) => `cvz0_${t}`,
  cvCap: (t: number) => `cvz1_${t}`,
  /** 1 = the year draws, 0 = it may sweep a surplus (never both, P:956 vs P:1362). */
  drawOn: (t: number) => `suz0_${t}`,
  /** Tax-from-brokerage pull (P:952): income surplus left after spending, its regime, taxable exhausted. */
  tfA: (t: number) => `tfa_${t}`,
  tfSurplus: (t: number) => `taz0_${t}`,
  tfExhausted: (t: number) => `tbz0_${t}`,
  stRet: (t: number) => `stret_${t}`,
  stBr: (k: number, t: number) => `stb${k}_${t}`,
  fed: (t: number) => `fed_${t}`,
  st: (t: number) => `st_${t}`,
  sur: (t: number) => `sur_${t}`,
  drift: (t: number) => `drift_${t}`,
  ordSlack: (t: number) => `osl_${t}`,
  piSlack: (t: number) => `psl_${t}`,
  gainSlack: (t: number) => `gsl_${t}`,
  /** Constant column fixed at $1: carries residual constants inside shared expressions. */
  one: 'one',
  bEnd: 'bEnd',
  /** Max Spending: m·SPEND_REF (a dollar-sized column, so the $K scaling keeps it near 100). */
  S: 'spS',
};

/** Max Spending: the multiplier's column is m × this. */
export const SPEND_REF = 100_000;

/** Engine top-up drift: the top-up loop stops at a residual ≥ −$0.01 (P:1249), which is neither
 *  swept nor a shortfall. Free mode allows it per year, penalized above anything it could buy. */
const DRIFT_MAX = 0.01;
const DRIFT_PENALTY = 100;
/** Tie-break on taxable SS: where it costs nothing (absorbed by the deduction) the segment fill is
 *  otherwise free, but it still feeds MAGI. Minimal fill = the engine's f(PI). Worth < $2 in total. */
const SS_TIE_EPS = 1e-6;
/** Tie-break on the surplus sweep: the engine only sweeps income it did not need (draws are sized
 *  to the gap, P:956), never a draw. Where drawing and sweeping back ties with leaving the money in
 *  place (Roth or a 0%-gain taxable draw → taxable at full basis, or a pre-tax draw vs the same
 *  conversion at equal returns) the realized policy cannot reproduce it, so prefer no sweep. */
const SUR_TIE_EPS = 1e-6;
/** Max Spending: weight on the end value. Spending alone leaves every dollar above the legacy floor
 *  unpriced (a convex tax row could be overpaid there, or at m = mUb anywhere); a cent of
 *  spending is worth more than this buys in end value. */
const END_TIE_EPS = 1e-4;
/** A negative residual larger than this gets a bounded slack: the engine clamps the channel at 0
 *  (e.g. the HSA deduction, P:532-534), so a policy with less income than the reference must not
 *  make the model infeasible. The slack only adds income, so the minimizer uses it only when forced. */
const RESID_SLACK_MIN = 0.01;
/** IRMAA tier tops are strict (`MAGI < top × IF`, irmaa.ts:7). Free mode keeps a cent of room so the
 *  realized policy stays under. Fixed mode reproduces the engine's MAGI, so a cent would put a reference
 *  that sits under a top by less than that over it: a surcharge the engine never charged, and an
 *  infeasible cash identity (F15). There the margin is the solver's resolution ($1e-4 at LP_SCALE). */
const IRMAA_STRICT = 0.01;
const FIXED_STRICT = 1e-4;
/** Free mode keeps MAGI this far under each IRMAA tier top: the LP fills to the cliff, and the
 *  realized policy lands off its dollars by the realize tolerance plus linearization drift (RMD on
 *  a pre-tax balance that moved: ~$190 on I), which crosses a $1,000+ surcharge two years later
 *  (P3.1: Z58+r, Z65, I). Costs a few dollars of bracket room per year. Fixed mode stays exact. */
const IRMAA_FREE_MARGIN = 250;
/** Same rule at the ACA cliffs, on the cheaper side of each step (below 1.33F and the 4F cliff,
 *  above F); kinks need none. */
const ACA_FREE_MARGIN = 250;
/** Tangent points per convex ACA band segment (ends included), plus the reference MAGI. Worst
 *  underestimate between them s·h²/(4F): about $4 a year at h = w/4. */
const ACA_TANGENTS = 5;

export const fedBrackets = (fs: YearConstants['fs']) => (fs === 'MFJ' ? law().fedBracketsMFJ : law().fedBracketsSingle);
const ltcgBrackets = (fs: YearConstants['fs']) => (fs === 'MFJ' ? law().ltcgBracketsMFJ : law().ltcgBracketsSingle);
const irmaaTiers = (fs: YearConstants['fs']) => (fs === 'MFJ' ? law().irmaaTiersMFJ : law().irmaaTiersSingle);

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

export type StateMode = { kind: 'zero' } | { kind: 'flat'; rate: number } | { kind: 'brackets' };

export function stateMode(c: PlanConstants): StateMode {
  const p = stateProfile(c.state);
  if (!p) return { kind: 'zero' };
  if (p.brackets) return { kind: 'brackets' };
  const rate = c.state === 'CUSTOM' ? c.customStateRate : p.effectiveRate;
  return rate === 0 ? { kind: 'zero' } : { kind: 'flat', rate };
}

/** Taxable Social Security as segments of provisional income: [start, length, slope], computed
 *  from the engine's own function so the breakpoints and slopes are exact (tax.ts:82-101). */
export function ssSegments(ss: number, fs: YearConstants['fs']): Array<{ len: number; slope: number }> {
  const f = (pi: number) => taxableSocialSecurity(pi, ss, fs);
  const base = fs === 'MFJ' ? 32000 : 25000;
  const upper = fs === 'MFJ' ? 44000 : 34000;
  const tier1 = Math.min(0.5 * (upper - base), 0.5 * ss);
  const pts = [...new Set([0, base, upper, base + ss, upper + (0.85 * ss - tier1) / 0.85])]
    .filter((p) => p >= 0)
    .sort((a, b) => a - b);
  const segs: Array<{ len: number; slope: number }> = [];
  for (let j = 0; j < pts.length; j++) {
    const len = j + 1 < pts.length ? pts[j + 1] - pts[j] : Infinity;
    if (len <= 1e-9) continue;
    const probe = Number.isFinite(len) ? len : 1;
    const slope = (f(pts[j] + probe) - f(pts[j])) / probe;
    const prev = segs[segs.length - 1];
    if (prev && Math.abs(prev.slope - slope) < 1e-12 && Number.isFinite(prev.len)) prev.len += len;
    else segs.push({ len, slope });
  }
  return segs;
}

/** Boundaries after segment j that need an ordering binary: some later slope is below an earlier
 *  one, so a minimizer would fill out of order. */
export function orderingNeeded(slopes: number[]): boolean[] {
  return slopes.slice(0, -1).map((_, j) => {
    const earlierMax = Math.max(...slopes.slice(0, j + 1));
    const laterMin = Math.min(...slopes.slice(j + 1));
    return laterMin < earlierMax - 1e-12;
  });
}

/** Per-year upper bounds valid for every policy, used for big-M values and variable bounds.
 *  wealth: total start-of-year wealth (no spending, every inflow kept); preTax: pre-tax balance
 *  with no withdrawals. Income pieces are bounded by what could leave each bucket this year. */
export interface YearBounds { wealth: number; preTax: number; pi: number; ord: number; ltcg: number; magi: number;
  /** Net investment income (gains + ordinary dividends). */
  nii: number }

export function yearBounds(c: PlanConstants): YearBounds[] {
  let W = c.T0 + c.Tr0 + c.R0;
  let TrUb = c.Tr0;
  const pos = (x: number) => Math.max(0, x);
  return c.years.map((y) => {
    const k = taxableCoefs(c, y);
    const r = y.resid;
    const g = Math.max(y.gT, y.gTr, y.gR, 0);
    const preTaxOut = TrUb * (1 + Math.max(y.gTr, 0)) + y.cTrad + r.avTr;
    const taxableOut = W * (1 + Math.max(y.gT, 0)) + y.cTax + r.avT;
    const ltcg = y.gf * taxableOut + k.qualDiv * W + pos(r.ltcg);
    const ord = 0.85 * y.ss + y.otherTaxable + preTaxOut + k.ordDiv * W + pos(r.ord);
    const exempt = y.exemptStream + k.exemptInt * W;
    const b: YearBounds = {
      wealth: W,
      preTax: TrUb,
      pi: y.otherTaxable + exempt + 0.5 * y.ss + preTaxOut + k.annualDiv * W + y.gf * taxableOut + pos(r.pi),
      ord,
      ltcg,
      magi: ord + ltcg + exempt,
      nii: ltcg + k.ordDiv * W + pos(r.nii),
    };
    W = W * (1 + g) + y.cTax + y.cTrad + y.cRoth + y.ss + y.otherGross + pos(r.T) + pos(r.Tr) + pos(r.R) + pos(r.cash) + r.avT + r.avTr + r.avR;
    TrUb = TrUb * (1 + Math.max(y.gTr, 0)) + y.cTrad + pos(r.Tr) + r.avTr;
    return b;
  });
}

export function buildModel(c: PlanConstants, opts: ModelOptions = {}): BuiltModel {
  const lp = new LpBuilder();
  const N = c.years.length;
  const sm = stateMode(c);
  const frozen = new Set<FrozenKind>();
  const ub = yearBounds(c);

  for (let t = 0; t <= N; t++) {
    // Valid bounds tighten the relaxation; the end-of-plan row reuses the last year's growth.
    const W = t < N ? ub[t].wealth : Infinity;
    lp.addVar(V.T(t), 0, W); lp.addVar(V.B(t), 0, W); lp.addVar(V.Tr(t), 0, t < N ? ub[t].preTax : Infinity); lp.addVar(V.R(t), 0, W);
  }
  lp.fix(V.T(0), c.T0); lp.fix(V.B(0), c.B0); lp.fix(V.Tr(0), c.Tr0); lp.fix(V.R(0), c.R0);
  lp.addVar(V.one, 1, 1);
  const sp = opts.spend;
  if (sp) lp.addVar(V.S, sp.mLb * SPEND_REF, sp.mUb * SPEND_REF);
  /** Spending this year: a constant, or the multiplier's term moved to the left-hand side. */
  const spendConst = (y: YearConstants) => (sp ? 0 : y.spend);
  const spendTerm = (y: YearConstants): Terms => (sp && y.spend !== 0 ? [[-y.spend / SPEND_REF, V.S]] : []);
  const constTerm = (v: number): Terms => (v !== 0 ? [[v, V.one]] : []);
  const slack = (name: string, r: number): Terms => (r < -RESID_SLACK_MIN ? [[1, lp.addVar(name, 0, -r)]] : []);

  // Terms per year reused by later years (IRMAA lookback): MAGI = ord + ltcg + exempt income.
  const magiTerms: Terms[] = [];
  const magiConst: number[] = [];

  for (let t = 0; t < N; t++) {
    const y = c.years[t];
    const k = taxableCoefs(c, y);
    const [T, B, Tr, R] = [V.T(t), V.B(t), V.Tr(t), V.R(t)];
    const [wT, wTr, wR, cv] = [V.wT(t), V.wTr(t), V.wR(t), V.cv(t)];
    for (const n of [wT, wTr, wR, cv]) lp.addVar(n);
    const decide = y.eitherRetired && !opts.fixDecisions;
    if (!decide) {
      lp.fix(wT, y.ref.wT); lp.fix(wTr, y.ref.wTr); lp.fix(wR, y.ref.wR); lp.fix(cv, y.ref.cv);
    } else if (opts.fixConversions) {
      const sz = opts.convSizing?.[t];
      if (sz) addConvSizing(lp, t, y, sz, ub[t]);
      else lp.fix(cv, y.ref.cv);
    }
    if (decide && opts.lockAge != null && y.ageA < opts.lockAge) lp.fix(wTr, 0);
    lp.addVar(V.sur(t));
    lp.addVar(V.drift(t), 0, DRIFT_MAX);
    if (opts.fixDecisions) lp.fix(V.drift(t), y.ref.deficit);
    const gTn = 1 + y.gT - k.dist;
    const rs = y.resid;

    // Same-year availability (P:897, 901-902), relaxed by what the reference drew beyond it.
    lp.addRow(`avT_${t}`, [[1, wT], [-gTn, T]], '<=', y.cTax + rs.avT);
    lp.addRow(`avTr_${t}`, [[1, wTr], [1, cv], [y.rmdK - (1 + y.gTr), Tr]], '<=', y.cTrad + rs.avTr);
    lp.addRow(`avR_${t}`, [[1, wR], [-1, cv], [-(1 + y.gR), R]], '<=', y.cRoth + rs.avR);

    // Balances (P:1105-1127, surplus sweep P:1362-1367) plus frozen flows.
    lp.addRow(`balT_${t}`, [[1, V.T(t + 1)], [-gTn, T], [1, wT], [-1, V.sur(t)]], '=', y.cTax + rs.T);
    lp.addRow(`balTr_${t}`, [[1, V.Tr(t + 1)], [-(1 + y.gTr - y.rmdK), Tr], [1, wTr], [1, cv]], '=', y.cTrad + rs.Tr);
    lp.addRow(`balR_${t}`, [[1, V.R(t + 1)], [-(1 + y.gR), R], [1, wR], [-1, cv]], '=', y.cRoth + rs.R);
    lp.addRow(`balB_${t}`, [[1, V.B(t + 1)], [-1, B], [-k.basisAdd, T], [1 - y.gf, wT], [-1, V.sur(t)]], '=', y.cTax + rs.B);

    // Pre-tax money taxed as ordinary income this year: draws, conversion, RMD.
    const preTaxOut: Terms = [[1, wTr], [1, cv], [y.rmdK, Tr]];
    // Realized gains and qualified dividends (P:970).
    const gainTerms: Terms = [[y.gf, wT], [k.qualDiv, T], ...constTerm(rs.ltcg), ...slack(V.gainSlack(t), rs.ltcg)];
    const hasGains = y.gf > 0 || k.qualDiv > 0 || rs.ltcg > RESID_SLACK_MIN;

    // Taxable Social Security (P:974-975): f(PI), PI = AGI items + exempt income + ½ SS.
    lp.addVar(V.tSS(t));
    if (y.ss <= 0) lp.fix(V.tSS(t), 0);
    else addSocialSecurity(lp, t, y, ub[t].pi, [
      ...preTaxOut, [k.annualDiv + k.exemptInt, T], [y.gf, wT], ...slack(V.piSlack(t), rs.pi),
    ], y.otherTaxable + y.exemptStream + 0.5 * y.ss + rs.pi);

    // Ordinary income = deduction absorbed + bracket fill (P:977, tax.ts:150-153).
    const brackets = fedBrackets(y.fs);
    lp.addVar(V.u(t), 0, y.stdD + y.sbBase);
    const fill: Terms = brackets.map(([top], b) => {
      const prev = b === 0 ? 0 : brackets[b - 1][0];
      const width = top === Infinity ? Infinity : (top - prev) * y.IF;
      return [1, lp.addVar(V.x(b, t), 0, width)] as const;
    });
    lp.addRow(`ord_${t}`, [...fill, [1, V.u(t)], [-1, V.tSS(t)], ...neg(preTaxOut), [-k.ordDiv, T], ...neg(slack(V.ordSlack(t), rs.ord))], '=', y.otherTaxable + rs.ord);
    // Deduction left over after ordinary income comes off gains (tax.ts yearFederalTax). ug shares the
    // deduction with u and may be non-zero only once ordinary income is fully absorbed (Σx = 0): a
    // binary, only where ordinary income can pass the deduction.
    const ugUb = Math.min(y.stdD + y.sbBase, ub[t].ltcg);
    const ug = hasGains ? lp.addVar(V.ug(t), 0, ugUb) : null;
    const deduction: Terms = ug ? [[1, V.u(t)], [1, ug]] : [[1, V.u(t)]];
    if (ug && ub[t].ord > y.stdD) {
      const z = lp.addBinary(V.ugOff(t));
      lp.addRow(`ugx_${t}`, [...fill, [-ub[t].ord, z]], '<=', 0);
      lp.addRow(`ugz_${t}`, [[1, ug], [ugUb, z]], '<=', ugUb);
    }

    // MAGI for NIIT and the senior bonus (P:980): ordinary income (pre-deduction) + gains.
    const magiFed: Terms = [...fill, [1, V.u(t)], ...gainTerms];
    const magiFedUb = ub[t].ord + ub[t].ltcg;
    if (y.sbBase > 0) addSeniorBonus(lp, t, y, magiFedUb, magiFed, deduction);
    else if (ug) lp.addRow(`ded_${t}`, deduction, '<=', y.stdD);

    // LTCG stacked on taxable ordinary income (tax.ts:108-131), net of the leftover deduction ug.
    const ltcgTax: Terms = hasGains ? addLtcg(lp, t, y, ub[t], fill, gainTerms, ug!) : [];

    lp.addVar(V.fed(t));
    lp.addRow(`fed_${t}`, [[1, V.fed(t)], ...brackets.map(([, rate], b) => [-rate, V.x(b, t)] as const), ...neg(ltcgTax)], '=', 0);

    // NIIT (P:999, niit.ts): 3.8% × min(NII, max(0, MAGI − threshold)); NII = gains + ordinary dividends.
    lp.addVar(V.niit(t));
    addNiit(lp, t, y, magiFedUb, ub[t].nii, ub[t].ord, magiFed, [...gainTerms, [k.ordDiv, T], ...constTerm(rs.nii)]);

    // MAGI for IRMAA (P:981): ordinary income (pre-deduction) + gains + exempt income.
    magiTerms.push([...fill, [1, V.u(t)], ...gainTerms, [k.exemptInt, T]]);
    magiConst.push(y.exemptStream);

    // ACA premium (P:924-933): ACA MAGI = IRMAA MAGI + non-taxable SS. Bounds: draws, conversions
    // and gains ≥ the residual constants; ord − tSS ≤ the ord bound less its 0.85·SS. A column only
    // in subsidized years (`acaTerm`): elsewhere the premium is a constant (0, or P without APTC), so
    // a plan without ACA keeps its LP text, and with it HiGHS's node-limited search path.
    const acaVar = y.aca.P > 0 && y.aca.subsidy;
    const acaConst = y.aca.P > 0 && !y.aca.subsidy ? y.aca.P : 0;
    const acaTerm: Terms = acaVar ? [[-1, V.aca(t)]] : [];
    if (acaVar) {
      lp.addVar(V.aca(t));
      addAca(lp, t, y, [...magiTerms[t], [-1, V.tSS(t)]], magiConst[t] + y.ss,
        y.otherTaxable + y.exemptStream + y.ss + rs.ord + rs.ltcg, ub[t].magi + 0.15 * y.ss, !!opts.fixDecisions);
    }

    // IRMAA (P:994-997): tier of MAGI two years back (same year for t < 2), current year's IF.
    lp.addVar(V.irmaa(t));
    if (y.n65 === 0) lp.fix(V.irmaa(t), 0);
    else {
      const s = t >= 2 ? t - 2 : t;
      addIrmaa(lp, t, y, c.years[s].fs, ub[s].magi, magiTerms[s], magiConst[s], opts.fixDecisions ? FIXED_STRICT : IRMAA_FREE_MARGIN);
    }

    // State tax (stateTax.ts:135-178).
    lp.addVar(V.st(t));
    addStateTax(lp, t, c, y, sm, k, preTaxOut, gainTerms);

    if (decide) addDrawOrSweep(lp, t, c, y, ub[t].wealth, rs, acaConst, sp ? y.spend * sp.mLb : y.spend);

    // Cash (P:1243-1246): every inflow and draw pays spending and all taxes; the rest is swept.
    lp.addRow(`cash_${t}`, [
      [1, wT], [1 - y.earlyK, wTr], [1, wR], [k.dist, T], [y.rmdK, Tr],
      [-1, V.fed(t)], [-1, V.st(t)], [-1, V.irmaa(t)], [-1, V.niit(t)], ...acaTerm, [-1, V.sur(t)], [1, V.drift(t)], ...spendTerm(y),
    ], '=', spendConst(y) + acaConst + rs.st + rs.early - rs.cash - y.ss - y.otherGross);
    if (decide && c.payTaxFromBrokerage) addTaxFromBrokerage(lp, t, c, y, ub[t], gTn, acaTerm, acaConst, sp);
  }

  // Objective (spec §5.4, P:1406): R + min(B, T) + (T − min)(1 − ltcgRate) + Tr(1 − ordRate), real.
  lp.addVar(V.bEnd);
  lp.addRow('bEndB', [[1, V.bEnd], [-1, V.B(N)]], '<=', 0);
  lp.addRow('bEndT', [[1, V.bEnd], [-1, V.T(N)]], '<=', 0);
  const d = 1 / c.IFlast;
  const endValue: Terms = [[d, V.R(N)], [d * c.ltcgRate, V.bEnd], [d * (1 - c.ltcgRate), V.T(N)], [d * (1 - c.ordRate), V.Tr(N)]];
  if (sp) {
    // End value ≥ legacy; maximize lifetime real spending (m × the reference's), in dollars so the
    // drift penalty and tie-breaks keep their meaning.
    lp.addRow('legacy', endValue, '>=', sp.legacy - c.scoreOffset);
    const real = c.years.reduce((a, y) => a + y.spend / y.IF, 0);
    lp.setObjective('max', [
      [real / SPEND_REF, V.S],
      ...endValue.map(([k, n]) => [k * END_TIE_EPS, n] as const),
      ...c.years.map((_, t) => [-DRIFT_PENALTY, V.drift(t)] as const),
      ...c.years.map((_, t) => [-SS_TIE_EPS, V.tSS(t)] as const),
      ...c.years.map((_, t) => [-SUR_TIE_EPS, V.sur(t)] as const),
    ]);
    return { lp, frozenKinds: [...frozen] };
  }
  lp.setObjective('max', [
    ...endValue,
    ...c.years.map((_, t) => [-DRIFT_PENALTY, V.drift(t)] as const),
    ...c.years.map((_, t) => [-SS_TIE_EPS, V.tSS(t)] as const),
    ...c.years.map((_, t) => [-SUR_TIE_EPS, V.sur(t)] as const),
  ]);

  return { lp, frozenKinds: [...frozen] };
}

/** Draws and the surplus sweep are exclusive (free mode, decision years): the engine sizes draws
 *  to the gap (P:956) and sweeps only income it did not need (P:1362), so a model that draws and
 *  sweeps the excess back to taxable (filling a low bracket from pre-tax, a basis step-up) proposes
 *  what no policy can realize. Without draws the sweep is at most the year's non-draw cash less
 *  spending (taxes ≥ 0); where that bound is ≤ 0 the sweep is 0 and no binary is needed. */
function addDrawOrSweep(lp: LpBuilder, t: number, c: PlanConstants, y: YearConstants, W: number, rs: YearConstants['resid'], acaConst: number, spendLb: number): void {
  const k = taxableCoefs(c, y);
  const pos = (x: number) => Math.max(0, x);
  const g = Math.max(y.gT, y.gTr, y.gR, 0);
  const preTaxUb = W * (1 + g);
  const surUb = k.dist * W * (1 + g) + y.rmdK * preTaxUb + DRIFT_MAX + y.ss + y.otherGross + pos(rs.cash) + pos(-rs.st) - spendLb - acaConst;
  if (surUb <= 0) { lp.fix(V.sur(t), 0); return; }
  const drawUb = W * (1 + g) + y.cTax + y.cTrad + y.cRoth + pos(rs.avT) + pos(rs.avTr) + pos(rs.avR);
  const z = lp.addBinary(V.drawOn(t));
  lp.addRow(`dw_${t}`, [[1, V.wT(t)], [1, V.wTr(t)], [1, V.wR(t)], [-drawUb, z]], '<=', 0);
  lp.addRow(`sw_${t}`, [[1, V.sur(t)], [surUb, z]], '<=', surUb);
}

/** Tax paid from brokerage (P:948-956, free mode, decision years): with `payTaxFromBrokerage` the
 *  engine pulls the year's tax burden that income left over after spending cannot cover from
 *  taxable before the blend applies, so taxable draws are at least
 *  min(max(0, taxes − A), taxable available), A = max(0, non-draw cash − spending). No window can
 *  send those taxes to pre-tax or Roth. Binaries: `tbz` (taxable exhausted: the draw is all of it)
 *  and, only in years where non-draw cash can both exceed and fall short of spending, `taz` (A > 0).
 *  Non-draw cash uses the frozen cash residual (HSA, TIPS, lump sums) as the engine's income-for-tax
 *  terms. */
function addTaxFromBrokerage(lp: LpBuilder, t: number, c: PlanConstants, y: YearConstants, b: YearBounds, gTn: number, acaTerm: Terms, acaConst: number, sp?: ModelOptions['spend']): void {
  const k = taxableCoefs(c, y);
  const rs = y.resid;
  const pos = (x: number) => Math.max(0, x);
  const g = Math.max(y.gT, y.gTr, y.gR, 0);
  const W = b.wealth * (1 + g);
  // e = non-draw cash − spending = E0 + dist·T + RMD.
  const E0 = y.ss + y.otherGross + rs.cash - y.spend;
  const eUb = E0 + (k.dist + y.rmdK) * W;
  const eTerms: Terms = [[k.dist, V.T(t)], [y.rmdK, V.Tr(t)]];
  if (sp) {
    // E0 = base − m·spend over m ∈ [mLb, mUb]: the rows carry the spend term; bounds and the
    // big-M take the end of the range that makes them valid.
    const base = y.ss + y.otherGross + rs.cash;
    const sT: Terms = y.spend !== 0 ? [[y.spend / SPEND_REF, V.S]] : [];
    const eMax = base - y.spend * sp.mLb + (k.dist + y.rmdK) * W;
    const eMin0 = base - y.spend * sp.mUb;
    const A = lp.addVar(V.tfA(t), 0, pos(eMax));
    if (eMax > 0) {
      lp.addRow(`tfae_${t}`, [[1, A], ...neg(eTerms), ...sT], '>=', base);
      if (eMin0 >= 0) lp.addRow(`tfaE_${t}`, [[1, A], ...neg(eTerms), ...sT], '<=', base);
      else {
        const a = lp.addBinary(V.tfSurplus(t));
        const M = -eMin0;
        lp.addRow(`tfa1_${t}`, [[1, A], ...neg(eTerms), ...sT, [M, a]], '<=', base + M);
        lp.addRow(`tfa0_${t}`, [[1, A], [-eMax, a]], '<=', 0);
      }
    }
    addBrokeragePull(lp, t, y, b, gTn, W, acaTerm, acaConst, A);
    return;
  }
  const A = lp.addVar(V.tfA(t), 0, pos(eUb));
  if (eUb > 0) {
    lp.addRow(`tfae_${t}`, [[1, A], ...neg(eTerms)], '>=', E0);
    if (E0 >= 0) lp.addRow(`tfaE_${t}`, [[1, A], ...neg(eTerms)], '<=', E0); // A = e
    else {
      const a = lp.addBinary(V.tfSurplus(t));
      // A ≤ e + M(1 − a), M = −E0 ≥ −e.
      lp.addRow(`tfa1_${t}`, [[1, A], ...neg(eTerms), [-E0, a]], '<=', 0);
      lp.addRow(`tfa0_${t}`, [[1, A], [-eUb, a]], '<=', 0);
    }
  }
  addBrokeragePull(lp, t, y, b, gTn, W, acaTerm, acaConst, A);
}

/** The pull itself: taxable draws ≥ taxes − A, or all of taxable (`tbz`). */
function addBrokeragePull(lp: LpBuilder, t: number, y: YearConstants, b: YearBounds, gTn: number, W: number, acaTerm: Terms, acaConst: number, A: string): void {
  const rs = y.resid;
  const pos = (x: number) => Math.max(0, x);
  // Taxes: fed + st + irmaa + niit + ACA (a column, or a constant without APTC) + the state residual, and the
  // pre-59½ penalty (earlyK per pre-tax dollar plus its residual).
  const taxConst = rs.st + acaConst + rs.early;
  const taxUb = b.magi + 12 * 2 * y.IF * 1_000 + (acaTerm.length ? y.aca.P : 0) + y.earlyK * b.magi + pos(taxConst);
  const z = lp.addBinary(V.tfExhausted(t));
  // Not exhausted: wT ≥ taxes − A (wT ≥ 0 already). Exhausted: wT = availability (row avT bounds it above).
  const earlyTerm: Terms = y.earlyK > 0 ? [[-y.earlyK, V.wTr(t)]] : [];
  lp.addRow(`tfp_${t}`, [[1, V.wT(t)], [-1, V.fed(t)], [-1, V.st(t)], [-1, V.irmaa(t)], [-1, V.niit(t)], ...acaTerm, ...earlyTerm, [1, A], [taxUb, z]], '>=', taxConst);
  const avUb = W + y.cTax + pos(rs.avT);
  lp.addRow(`tfx_${t}`, [[1, V.wT(t)], [-gTn, V.T(t)], [-avUb, z]], '>=', y.cTax + rs.avT - avUb);
}

const neg = (terms: Terms): Terms => terms.map(([c, v]) => [-c, v] as const);

/** Incremental (delta) formulation: PI = Σ δ_j, δ_j ∈ [0, len_j], tSS = Σ slope_j δ_j, with an
 *  ordering binary z_j (δ_j full before δ_{j+1} opens) wherever a later slope is lower. */
function addSocialSecurity(lp: LpBuilder, t: number, y: YearConstants, piUb: number, piTerms: Terms, piConst: number): void {
  const segs = ssSegments(y.ss, y.fs);
  const need = orderingNeeded(segs.map((s) => s.slope));
  // Cap each segment by what PI can reach: room left above the segment's start.
  let start = 0;
  const caps = segs.map((s) => {
    const cap = Math.max(0, Math.min(s.len, piUb - start));
    start += s.len;
    return cap;
  });
  segs.forEach((_, j) => lp.addVar(V.ssSeg(j, t), 0, caps[j]));
  lp.addRow(`pi_${t}`, [...segs.map((_, j) => [1, V.ssSeg(j, t)] as const), ...neg(piTerms)], '=', piConst);
  lp.addRow(`tss_${t}`, [[1, V.tSS(t)], ...segs.map((s, j) => [-s.slope, V.ssSeg(j, t)] as const)], '=', 0);
  need.forEach((on, j) => {
    // Unreachable boundary: the next segment's cap is already 0.
    if (!on || caps[j + 1] <= 0) return;
    const z = lp.addBinary(V.ssOrd(j, t));
    const len = segs[j].len;
    const nextCap = caps[j + 1];
    lp.addRow(`ssf${j}_${t}`, [[1, V.ssSeg(j, t)], [-len, z]], '>=', 0);
    lp.addRow(`sso${j}_${t}`, [[1, V.ssSeg(j + 1, t)], [-nextCap, z]], '<=', 0);
  });
}

/** LTCG bands 0 / 15 / 20%. Room in a band is max(0, top·IF − O) with O = taxable ordinary income;
 *  the max needs a binary (band closed when O passes its top), skipped where O cannot reach it. */
function addLtcg(lp: LpBuilder, t: number, y: YearConstants, b0: YearBounds, fill: Terms, gainTerms: Terms, ug: string): Terms {
  const bands = ltcgBrackets(y.fs);
  const ltNames = bands.map((_, b) => lp.addVar(V.lt(b, t)));
  lp.addRow(`ltcg_${t}`, [...ltNames.map((n) => [1, n] as const), [1, ug], ...neg(gainTerms)], '=', 0);
  // Cumulative room: l_0 + … + l_b ≤ max(0, top_b·IF − O) for every band with a finite top.
  bands.forEach(([top], b) => {
    if (top === Infinity) return;
    const cap = top * y.IF;
    const cum: Terms = ltNames.slice(0, b + 1).map((n) => [1, n] as const);
    // O never exceeds the cap: the band never closes, so the plain room row is exact.
    if (b0.ord <= cap) {
      lp.addRow(`ltr${b}_${t}`, [...cum, ...fill], '<=', cap);
      return;
    }
    const mRoom = b0.ltcg + b0.ord - cap;
    const z = lp.addBinary(V.ltFull(b, t));
    lp.addRow(`ltr${b}_${t}`, [...cum, ...fill, [-mRoom, z]], '<=', cap);
    lp.addRow(`ltc${b}_${t}`, [...cum, [b0.ltcg, z]], '<=', b0.ltcg);
  });
  return bands.map(([, rate], b) => [rate, ltNames[b]] as const).filter(([r]) => r > 0);
}

/** Senior bonus (tax.ts:57-72): sb = max(0, base − rate·max(0, MAGI − thr)), and the deduction
 *  absorbed is u ≤ stdD + sb. A bigger deduction never costs tax, so sb sits at its upper bound
 *  whenever it matters; the outer max(0, ·) is the non-convex part: binary z = 1 once MAGI passes
 *  the full phase-out point (sb = 0), only where MAGI can reach it. */
function addSeniorBonus(lp: LpBuilder, t: number, y: YearConstants, magiUb: number, magi: Terms, deduction: Terms): void {
  const thr = y.fs === 'MFJ' ? SENIOR_BONUS_PHASEOUT_START_MFJ : SENIOR_BONUS_PHASEOUT_START_SINGLE;
  const sb = lp.addVar(V.sb(t), 0, y.sbBase);
  lp.addRow(`sbu_${t}`, [...deduction, [-1, sb]], '<=', y.stdD);
  if (magiUb <= thr) { lp.fix(sb, y.sbBase); return; }
  const scaled: Terms = magi.map(([c, v]) => [y.sbRate * c, v] as const);
  const out = thr + y.sbBase / y.sbRate;
  if (magiUb <= out) {
    lp.addRow(`sbp_${t}`, [[1, sb], ...scaled], '<=', y.sbBase + y.sbRate * thr);
    return;
  }
  const z = lp.addBinary(V.sbOut(t));
  lp.addRow(`sbp_${t}`, [[1, sb], ...scaled, [-(y.sbRate * (magiUb - thr) - y.sbBase), z]], '<=', y.sbBase + y.sbRate * thr);
  lp.addRow(`sbz_${t}`, [[1, sb], [y.sbBase, z]], '<=', y.sbBase);
}

/** NIIT ≥ each branch of the min, with binary z choosing the branch that binds (z = 1: NII, the
 *  deep regime where MAGI − thr ≥ NII). Tax is minimized, so niit = the smaller branch, ≥ 0.
 *  MAGI − thr − NII = X − thr, X = non-investment income ≥ 0 (bounded by ordinary income), so:
 *  years where MAGI cannot pass thr carry no NIIT; years where X cannot pass thr always bind on
 *  MAGI (convex, no binary); otherwise big-Ms 0.038·(X_ub − thr) and 0.038·thr are valid. */
function addNiit(lp: LpBuilder, t: number, y: YearConstants, magiUb: number, niiUb: number, xUb: number, magi: Terms, nii: Terms): void {
  const thr = y.fs === 'MFJ' ? NIIT_THRESHOLD_MFJ : NIIT_THRESHOLD_SINGLE;
  if (magiUb <= thr || niiUb <= 0) { lp.fix(V.niit(t), 0); return; }
  const magiRow: Terms = [[1, V.niit(t)], ...magi.map(([c, v]) => [-NIIT_RATE * c, v] as const)];
  if (xUb <= thr) { lp.addRow(`nim_${t}`, magiRow, '>=', -NIIT_RATE * thr); return; }
  const z = lp.addBinary(V.niitBranch(t));
  const m1 = NIIT_RATE * (xUb - thr);
  const m2 = NIIT_RATE * thr;
  lp.addRow(`nim_${t}`, [...magiRow, [m1, z]], '>=', -NIIT_RATE * thr);
  lp.addRow(`nii_${t}`, [[1, V.niit(t)], ...nii.map(([c, v]) => [-NIIT_RATE * c, v] as const), [-m2, z]], '>=', -m2);
}

/** One regime of the ACA premium over ACA MAGI M, from `lo` up to the next regime's `lo`: a
 *  constant, or c(M) = M·(pL + s·(M/F − rL)) inside an applicable-percentage band. `lowerOwns`: M =
 *  lo still belongs to the regime below (no regime does today: the engine charges 0 below ACA_MAGI_FLOOR,
 *  P from it). */
export interface AcaRegime { lo: number; lowerOwns: boolean; v?: number; quad?: { pL: number; s: number; rL: number; F: number } }

export const acaRegimeValue = (g: AcaRegime, M: number): number =>
  g.quad ? M * (g.quad.pL + g.quad.s * (M / g.quad.F - g.quad.rL)) : g.v!;

/** aca.ts as regimes: 0 below ACA_MAGI_FLOOR, P below F, 0 in the Medicaid range, min(P, c(M)) across the
 *  bands from 1.33F (the band is cut at M* where c reaches P), P from min(M*, 4F) up. */
export function acaRegimes(P: number, F: number): AcaRegime[] {
  const out: AcaRegime[] = [
    { lo: -Infinity, lowerOwns: false, v: 0 },
    { lo: ACA_MAGI_FLOOR, lowerOwns: false, v: P },
    { lo: F, lowerOwns: false, v: 0 },
  ];
  for (const [rL, rH, pL, pH] of law().acaPctBands) {
    if (rL < 1.33) continue; // the Medicaid range returns before the band lookup (aca.ts:56)
    const quad = { pL, s: (pH - pL) / (rH - rL), rL, F };
    const g: AcaRegime = { lo: rL * F, lowerOwns: false, quad };
    if (acaRegimeValue(g, rL * F) >= P) { out.push({ lo: rL * F, lowerOwns: false, v: P }); return out; }
    out.push(g);
    if (acaRegimeValue(g, rH * F) >= P) {
      // c(M) = P: (s/F)·M² + (pL − s·rL)·M − P = 0, increasing root.
      const a = quad.s / F, b = pL - quad.s * rL;
      const mStar = a > 0 ? (-b + Math.sqrt(b * b + 4 * a * P)) / (2 * a) : P / b;
      out.push({ lo: mStar, lowerOwns: false, v: P });
      return out;
    }
  }
  out.push({ lo: 4 * F, lowerOwns: false, v: P });
  return out;
}

/** ACA premium, incremental over the breakpoints M can reach in [mLb, mUb]: M = mLb + Σ δ_j,
 *  δ_j ∈ [0, w_j], one cumulative binary z_j per breakpoint pinned both ways (δ_{j−1} ≥ w·z_j,
 *  δ_j ≤ w·z_j), so steps of either sign (the drop at F) are safe. aca = f(mLb) + Σ step_j·z_j +
 *  Σ π_j, π_j ≥ tangents of the segment's convex increment g(δ) = c(a + δ) − c(a) (g(0) = 0, so
 *  no big-M), exact at the reference MAGI. Cliff margins: strict in fixed mode, ACA_FREE_MARGIN on
 *  the cheaper side in free mode. */
function addAca(lp: LpBuilder, t: number, y: YearConstants, M: Terms, mConst: number, mLb: number, mUb: number, fixed: boolean): void {
  const regs = acaRegimes(y.aca.P, y.aca.F);
  const at = (x: number) => {
    let r = 0;
    regs.forEach((g, i) => { if (g.lo < x || (g.lo === x && !g.lowerOwns)) r = i; });
    return r;
  };
  const r0 = at(mLb);
  const segs = [{ a: mLb, reg: r0 }];
  for (let i = r0 + 1; i < regs.length && regs[i].lo < mUb; i++) segs.push({ a: regs[i].lo, reg: i });
  const w = segs.map((s, j) => Math.max(0, (j + 1 < segs.length ? segs[j + 1].a : Math.max(mUb, mLb)) - s.a));
  const d = segs.map((_, j) => lp.addVar(V.acaSeg(j, t), 0, w[j]));
  lp.addRow(`acm_${t}`, [...M, ...d.map((n) => [-1, n] as const)], '=', mLb - mConst);

  const terms: Array<readonly [number, string]> = [[1, V.aca(t)]];
  segs.forEach((s, j) => {
    const g = regs[s.reg];
    if (j > 0) {
      const bp = s.a;
      const raw = acaRegimeValue(g, bp) - acaRegimeValue(regs[segs[j - 1].reg], bp);
      const step = Math.abs(raw) > 1e-6 ? raw : 0; // bands meet continuously at their kinks
      const z = lp.addBinary(V.acaBp(j - 1, t));
      lp.addRow(`acf${j}_${t}`, [[1, d[j - 1]], [-w[j - 1], z]], '>=', 0);
      lp.addRow(`aco${j}_${t}`, [[1, d[j]], [-w[j], z]], '<=', 0);
      const strict = fixed ? FIXED_STRICT : IRMAA_STRICT;
      const mLo = (g.lowerOwns ? 0 : strict) + (!fixed && step > 0 ? ACA_FREE_MARGIN : 0);
      const mHi = (g.lowerOwns ? strict : 0) + (!fixed && step < 0 ? ACA_FREE_MARGIN : 0);
      if (mLo > 0) lp.addRow(`acl${j}_${t}`, [[1, d[j - 1]], [-mLo, z]], '<=', w[j - 1] - mLo);
      if (mHi > 0) lp.addRow(`ach${j}_${t}`, [[1, d[j]], [-mHi, z]], '>=', 0);
      if (step !== 0) terms.push([-step, z]);
    }
    if (!g.quad || w[j] <= 0) return;
    const p = lp.addVar(V.acaBand(j, t));
    terms.push([-1, p]);
    const c0 = acaRegimeValue(g, s.a);
    const { pL, s: sl, rL, F } = g.quad;
    const pts = new Set(Array.from({ length: ACA_TANGENTS }, (_, i) => (w[j] * i) / (ACA_TANGENTS - 1)));
    const ref = y.ref.acaMagi - s.a;
    if (ref > 0 && ref < w[j]) pts.add(ref);
    [...pts].forEach((x, i) => {
      const slope = pL + sl * (2 * (s.a + x) / F - rL);
      // π ≥ g(x) + g'(x)(δ − x)
      lp.addRow(`act${j}_${i}_${t}`, [[1, p], [-slope, d[j]]], '>=', acaRegimeValue(g, s.a + x) - c0 - slope * x);
    });
  });
  lp.addRow(`acv_${t}`, terms, '=', acaRegimeValue(regs[r0], mLb));
}

/** Mode-owned bracket-fill conversion (P3.5): cv = max(0, H), or min(cap, H) where the reference
 *  sat on the pre-tax cap, H linear in the year's draws and start balances around the reference
 *  (`bracketFillSizing`). The cap is the pre-tax money the year's draws leave, less the Roth draw
 *  (the engine converts what spending leaves, net of the round trip). Big-Ms from H's range over
 *  the variables' bounds. */
function addConvSizing(lp: LpBuilder, t: number, y: YearConstants, s: ConvSizing, b: YearBounds): void {
  const cv = V.cv(t);
  const terms: Array<readonly [number, string]> = [[s.cT, V.wT(t)], [s.cTr, V.wTr(t)], [s.cR, V.wR(t)], [s.aT, V.T(t)], [s.aTr, V.Tr(t)]];
  const k = s.H - s.cT * y.ref.wT - s.cTr * y.ref.wTr - s.cR * y.ref.wR - s.aT * s.T - s.aTr * s.Tr;
  // Range of H: each term at the end of its variable's range that lowers / raises it.
  const g = Math.max(y.gT, y.gTr, y.gR, 0);
  const hi = (v: string) => (v === V.Tr(t) ? b.preTax : v === V.T(t) ? b.wealth : b.wealth * (1 + g) + y.cTax + y.cTrad + y.cRoth);
  const hLb = k + terms.reduce((a, [c, v]) => a + Math.min(0, c * hi(v)), 0);
  const hUb = k + terms.reduce((a, [c, v]) => a + Math.max(0, c * hi(v)), 0);
  const H = lp.addVar(V.cvH(t), hLb, hUb);
  lp.addRow(`cvh_${t}`, [[1, H], ...terms.map(([c, v]) => [-c, v] as const)], '=', k);
  if (s.capped) {
    // cv = min(K, H), K = pre-tax after growth and contributions, less the RMD and the pre-tax draw
    // (P: bracket-fill in the gross-up loop). The Roth draw's netting is in H (cR = −1).
    const K: Terms = [[1 + y.gTr - y.rmdK, V.Tr(t)], [-1, V.wTr(t)]];
    const kUb = (1 + Math.max(y.gTr, 0)) * b.preTax + y.cTrad;
    const M = Math.max(kUb, Math.abs(hLb), hUb);
    const z = lp.addBinary(V.cvCap(t));
    lp.addRow(`cvk_${t}`, [[1, cv], ...neg(K)], '<=', y.cTrad);
    lp.addRow(`cvq_${t}`, [[1, cv], [-1, H]], '<=', 0);
    lp.addRow(`cvK_${t}`, [[1, cv], ...neg(K), [-M, z]], '>=', y.cTrad - M);
    lp.addRow(`cvQ_${t}`, [[1, cv], [-1, H], [M, z]], '>=', 0);
    return;
  }
  if (hUb <= 0) { lp.fix(cv, 0); return; }
  lp.addRow(`cvl_${t}`, [[1, cv], [-1, H]], '>=', 0);
  if (hLb >= 0) { lp.addRow(`cvu_${t}`, [[1, cv], [-1, H]], '<=', 0); return; }
  // cv = max(0, H): z = 1 where H > 0.
  const z = lp.addBinary(V.cvOn(t));
  lp.addRow(`cvu_${t}`, [[1, cv], [-1, H], [-hLb, z]], '<=', -hLb);
  lp.addRow(`cvz_${t}`, [[1, cv], [-hUb, z]], '<=', 0);
}

/** IRMAA as cumulative tier indicators: z_j = 1 iff MAGI ≥ top_j·IF (j = 0..4). The minimizer keeps
 *  z_j at 0 whenever MAGI allows; irmaa = 12·n65·IF·Σ z_j·(surcharge_{j+1} − surcharge_j). */
function addIrmaa(lp: LpBuilder, t: number, y: YearConstants, fsLookback: YearConstants['fs'], magiUb: number, magi: Terms, magiConst: number, margin: number): void {
  const tiers = irmaaTiers(fsLookback);
  const sur = tiers.map((x) => x.partB + x.partD);
  const terms: Array<readonly [number, string]> = [[1, V.irmaa(t)]];
  let prevZ: string | null = null;
  for (let j = 0; j + 1 < tiers.length; j++) {
    const top = tiers[j].magiTop * y.IF - margin;
    if (magiUb <= top) break; // MAGI can never reach this tier (or any above it)
    const z = lp.addBinary(V.irmaaTier(j, t));
    lp.addRow(`irm${j}_${t}`, [...magi, [-(magiUb - top), z]], '<=', top - magiConst);
    if (prevZ) lp.addRow(`iro${j}_${t}`, [[1, z], [-1, prevZ]], '<=', 0);
    prevZ = z;
    terms.push([-12 * y.n65 * y.IF * (sur[j + 1] - sur[j]), z]);
  }
  lp.addRow(`irmaa_${t}`, terms, '=', 12 * y.n65 * y.IF * sur[0]);
}

/** State tax. Flat profiles: rate × max(0, gross − exemptions). Bracketed profiles (NY): convex
 *  brackets over max(0, gross − std − exemptions), with the retirement exclusion max(0, ret − excl).
 *  Every max is convex and the model minimizes tax, so no binaries. The IL §204(g) AGI cap (no
 *  exemption above it) is a cliff and is left out: a relaxation (PS.4). The engine scores every
 *  candidate, and at the reference the denied exemption is in the frozen `resid.st`. */
function addStateTax(
  lp: LpBuilder, t: number, c: PlanConstants, y: YearConstants, sm: StateMode,
  k: ReturnType<typeof taxableCoefs>, preTaxOut: Terms, gainTerms: Terms,
): void {
  if (sm.kind === 'zero') { lp.fix(V.st(t), 0); return; }
  const p = stateProfile(c.state)!;
  // Indexed amounts × IF, statutory amounts by calendar year, unscaled: exactly what stateTax() applies (D8).
  const a = stateRowAmounts(c.state, y.calYear, y.IF);
  // nonExemptOrdinary (P:1007): streams + exempt interest × state share + ordinary dividends + gains.
  const income: Array<readonly [number, string]> = [[k.exemptInt * c.exemptStatePct + k.ordDiv, V.T(t)], ...gainTerms];
  let constIncome = y.otherNonExempt;
  if (!p.ssExempt) constIncome += y.nonExemptSS;
  if (!p.retirementExempt) {
    // Only persons 59½+ have the exclusion (NY §612(c)(3-a), PS.4).
    const excl = a.retirementExemptionPerPerson * y.n59h;
    if (excl > 0) {
      // max(0, retirement − exclusion), convex.
      lp.addVar(V.stRet(t));
      lp.addRow(`stret_${t}`, [[1, V.stRet(t)], ...neg(preTaxOut)], '>=', y.pension - excl);
      income.push([1, V.stRet(t)]);
    } else {
      income.push(...preTaxOut);
      constIncome += y.pension;
    }
  }
  const deductions = a.personalExemptionPerPerson * y.numPersons + a.over65ExemptionPerPerson * y.n65
    + (y.numPersons >= 2 ? a.stdDeductionMFJ : a.stdDeductionSingle);
  if (sm.kind === 'flat') {
    lp.addRow(`st_${t}`, [[1, V.st(t)], ...income.map(([cf, v]) => [-sm.rate * cf, v] as const)], '>=', sm.rate * (constIncome - deductions));
    return;
  }
  // Bracketed: Σ s_k ≥ gross − deductions, s_k ∈ [0, width_k], st = Σ rate_k s_k (rates rise). Tops are
  // the row's final dollars (statutory: unscaled).
  const br = (y.numPersons >= 2 ? a.bracketsMFJ : a.bracketsSingle)!;
  const segs = br.map(([top], b) => {
    const prev = b === 0 ? 0 : br[b - 1][0];
    return lp.addVar(V.stBr(b, t), 0, top === Infinity ? Infinity : top - prev);
  });
  lp.addRow(`stg_${t}`, [...segs.map((s) => [1, s] as const), ...neg(income)], '>=', constIncome - deductions);
  lp.addRow(`st_${t}`, [[1, V.st(t)], ...br.map(([, rate], b) => [-rate, segs[b]] as const)], '=', 0);
}

/** What a solve maximizes, in engine units: the end value, or under `spend` the multiplier m. */
export function modelObjective(c: PlanConstants, opts: Pick<ModelOptions, 'spend'> | undefined, val: (name: string) => number): number {
  return opts?.spend ? val(V.S) / SPEND_REF : modelScore(c, val);
}

/** Engine score of the model's end state, without the drift penalty. */
export function modelScore(c: PlanConstants, val: (name: string) => number): number {
  const N = c.years.length;
  const T = val(V.T(N)), B = val(V.B(N)), Tr = val(V.Tr(N)), R = val(V.R(N));
  const basis = Math.min(B, T);
  return (R + basis + (T - basis) * (1 - c.ltcgRate) + Tr * (1 - c.ordRate)) / c.IFlast + c.scoreOffset;
}
