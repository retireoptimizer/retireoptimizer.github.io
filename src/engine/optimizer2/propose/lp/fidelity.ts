/** Fidelity check (spec §8): fix the model's decisions to an engine projection's realized draws,
 *  solve (an evaluation), and compare per-year taxes, RMD, gains and balances, then the score. */
import type { Highs } from 'highs';
import type { Plan } from '../../../../schemas/plan';
import type { BlendPolicy } from '../../../blendPolicy';
import { runProjection } from '../../../projection';
import { extractConstants, type FrozenKind, type PlanConstants } from './constants';
import { buildModel, modelScore, taxableCoefs, V } from './model';
import { solveLp, type LpStatus } from './solve';

export interface FidelityYear {
  age: number;
  /** Engine (e) and model (m) values. */
  fed: [e: number, m: number];
  st: [number, number];
  irmaa: [number, number];
  niit: [number, number];
  aca: [number, number];
  rmd: [number, number];
  ltcg: [number, number];
  taxableSS: [number, number];
  T: [number, number];
  B: [number, number];
  Tr: [number, number];
  R: [number, number];
  /** Engine shortfall vs the unfunded cash the model's year carries (fixed from the engine). */
  shortfall: [number, number];
  /** |Δ(fed + st + irmaa + niit + aca)| and the year's allowance max($10, 0.1%). */
  taxErr: number;
  taxTol: number;
  /** Largest |Δ| over the four end-of-year balances. */
  balErr: number;
}

export interface FidelityResult {
  status: LpStatus;
  years: FidelityYear[];
  scoreEngine: number;
  scoreModel: number;
  /** |Δscore| / |scoreEngine|. */
  scoreRelErr: number;
  frozenKinds: FrozenKind[];
  pass: boolean;
  worst: { taxErr: number; taxAge: number; balErr: number; balAge: number };
  model: { vars: number; rows: number; binaries: number; seconds: number };
}

export const FIDELITY_TOL = { taxAbs: 10, taxRel: 0.001, bal: 10, scoreRel: 0.0005 };

export function fidelity(highs: Highs, plan: Plan, policy: BlendPolicy): FidelityResult {
  const proj = runProjection(plan, { policy });
  const c = extractConstants(plan, proj);
  const { lp, frozenKinds } = buildModel(c, { fixDecisions: true });
  // An evaluation, not a search: solve to zero gap so no convex row is left slack within tolerance.
  const sol = solveLp(highs, lp.toLpText(), { mipRelGap: 0 });
  const val = (n: string) => lp.value(sol.values, n);
  const scoreEngine = proj.endTaxAdjustedReal;
  const empty = sol.values.size === 0;
  const years = empty ? [] : proj.rows.map((r, t) => compareYear(c, t, r, val));
  const scoreModel = empty ? NaN : modelScore(c, val);
  const scoreRelErr = Math.abs(scoreModel - scoreEngine) / Math.max(1, Math.abs(scoreEngine));
  let worst = { taxErr: 0, taxAge: -1, balErr: 0, balAge: -1 };
  let ok = !empty && sol.status === 'optimal';
  for (const y of years) {
    if (y.taxErr > worst.taxErr) worst = { ...worst, taxErr: y.taxErr, taxAge: y.age };
    if (y.balErr > worst.balErr) worst = { ...worst, balErr: y.balErr, balAge: y.age };
    if (y.taxErr > y.taxTol || y.balErr > FIDELITY_TOL.bal) ok = false;
  }
  if (!(scoreRelErr <= FIDELITY_TOL.scoreRel)) ok = false;
  return {
    status: sol.status, years, scoreEngine, scoreModel, scoreRelErr, frozenKinds, pass: ok, worst,
    model: { vars: lp.numVars, rows: lp.numRows, binaries: lp.numBinaries, seconds: sol.seconds },
  };
}

function compareYear(
  c: PlanConstants, t: number,
  r: ReturnType<typeof runProjection>['rows'][number],
  val: (n: string) => number,
): FidelityYear {
  const y = c.years[t];
  const k = taxableCoefs(c, y);
  const fedM = val(V.fed(t));
  const stM = val(V.st(t)) + y.resid.st;
  const irmaaM = val(V.irmaa(t));
  const niitM = val(V.niit(t));
  const acaM = y.aca.P <= 0 ? 0 : y.aca.subsidy ? val(V.aca(t)) : y.aca.P;
  const rmdM = y.rmdK * val(V.Tr(t));
  const ltcgM = y.gf * val(V.wT(t)) + k.qualDiv * val(V.T(t)) + y.resid.ltcg + val(V.gainSlack(t));
  const taxE = r.fedTax + r.stateTaxAmt + r.irmaa + r.niit + r.acaPremium;
  const taxM = fedM + stM + irmaaM + niitM + acaM;
  const pair = (e: number, m: number): [number, number] => [e, m];
  const T = pair(r.endTaxable, val(V.T(t + 1)));
  const B = pair(r.endTaxableBasis, val(V.B(t + 1)));
  const Tr = pair(r.endTraditional, val(V.Tr(t + 1)));
  const R = pair(r.endRoth, val(V.R(t + 1)));
  return {
    age: r.ageA,
    fed: pair(r.fedTax, fedM),
    st: pair(r.stateTaxAmt, stM),
    irmaa: pair(r.irmaa, irmaaM),
    niit: pair(r.niit, niitM),
    aca: pair(r.acaPremium, acaM),
    rmd: pair(r.rmd, rmdM),
    ltcg: pair(r.ltcg, ltcgM),
    taxableSS: pair(y.frozen.taxableSS, val(V.tSS(t))),
    T, B, Tr, R,
    shortfall: pair(r.shortfall, val(V.drift(t))),
    taxErr: Math.abs(taxM - taxE),
    taxTol: Math.max(FIDELITY_TOL.taxAbs, FIDELITY_TOL.taxRel * Math.abs(taxE)),
    balErr: Math.max(...[T, B, Tr, R].map(([e, m]) => Math.abs(m - e))),
  };
}
