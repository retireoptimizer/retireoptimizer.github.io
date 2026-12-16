/** Per-year constants for the LP (spec §5, §5.3), taken from the plan and a reference projection.
 *
 *  Policy-independent constants (inflation, Social Security, streams, spending, contributions,
 *  deductions, brackets) are the engine's own values for each row. Linearization constants (gain
 *  fraction, RMD rate per pre-tax dollar) are fixed from the reference rows and refreshed per pass.
 *  `frozen` holds quantities the model does not compute yet: they enter as the reference row's
 *  values (D8), and `frozenKinds` records which ones a model uses.
 *
 *  Frozen-constant mode (D8, P2.5): features the model does not represent (HSA, TIPS, QCD and the
 *  charity deduction, lump sums, inherited accounts) enter as per-year residuals `resid`: what the
 *  engine's row has on each modeled channel (balances, cash, ordinary income, provisional income,
 *  gains, NII, state tax) beyond what the model's own formula gives at the reference decisions.
 *  The model therefore reproduces the reference projection by construction; on plans without such
 *  features every residual is float noise (`checks` and the fidelity tests keep that honest). */
import type { Plan } from '../../../../schemas/plan';
import type { ProjectionResult, ProjectionRow } from '../../../projection';
import type { FilingStatus } from '../../../filingStatus';
import { householdAgeFrame, resolveIncomeStreams, streamFactor } from '../../../streamWindow';
import { federalOrdinaryTax, seniorBonusDeduction, taxableSocialSecurity } from '../../../tax';
import { SENIOR_BONUS_PER_PERSON, SENIOR_BONUS_PHASEOUT_RATE } from '../../../law/statutory';
import { taxAdjustedRates } from '../../../taxAdjusted';
import { resolveStrategy } from '../../../strategy/resultSettings';
import { stateTax } from '../../../stateTax';
import { rmdDivisor, rmdStartAgeForDob } from '../../../rmd';
import { federalPovertyLevel } from '../../../aca';
import { asOfYear } from '../../../asOf';
import { past59Half } from '../../../earlyWithdrawal';

/** Quantities that enter as reference-row constants until the model covers them. */
export type FrozenKind = 'taxableSS' | 'ltcgTax' | 'irmaa' | 'niit' | 'seniorBonus' | 'aca' | 'stateTax';

export interface YearConstants {
  i: number;
  /** Calendar year of the row (start year + i): statutory state amounts are looked up by it (D8). */
  calYear: number;
  ageA: number;
  ageB?: number;
  IF: number;
  fs: FilingStatus;
  /** Either person retired: decisions exist, dividends are taxed, conversions allowed. */
  eitherRetired: boolean;
  /** Draws, conversion and cash as realized by the reference (fixed in years without decisions). */
  ref: { wT: number; wTr: number; wR: number; cv: number; taxFromBrok: number;
    /** Cash the year did not fund (−residual when negative): sub-cent top-up drift or a shortfall. */
    deficit: number;
    /** ACA MAGI (P:1432): the model's tangent point for the premium's convex bands. */
    acaMagi: number };
  /** Standard deduction incl. the charity deduction, excluding the senior bonus. */
  stdD: number;
  ss: number;
  otherGross: number;
  otherTaxable: number;
  otherNonExempt: number;
  pension: number;
  nonExemptSS: number;
  /** Exempt interest from income streams (portfolio exempt yield is modeled from T). */
  exemptStream: number;
  spend: number;
  cTax: number;
  cTrad: number;
  cRoth: number;
  gT: number;
  gTr: number;
  gR: number;
  /** RMD per dollar of start-of-year pre-tax balance (Σ_p s^p / div^p; exact for one owner). */
  rmdK: number;
  /** Realized gain per dollar of taxable draw (linearized, spec §5.3). */
  gf: number;
  /** Pre-59½ penalty per dollar of pre-tax draw (the engine's `earlyWdRate`, linearized at the reference).
   *  The rest of the penalty (inherited exemption, Roth beyond the basis) stays in `resid.cash`. */
  earlyK: number;
  numPersons: number;
  n65: number;
  /** Living persons 59½ or older: the count NY's retirement exclusion applies to (PS.4). */
  n59h: number;
  /** Frozen-constant residuals (D8): engine row minus the model's formula at the reference. Balances
   *  are end-of-year; `av*` relax same-year availability (year-end injections, top-up draws). */
  resid: YearResiduals;
  /** Senior bonus at MAGI 0 and its phase-out slope per $ of MAGI over the threshold, from the
   *  engine's own call (P:672, 982), so the eligible count copies Appendix A.2 (a dead spouse's age
   *  still counts; a Single survivor B is passed as both filer and spouse). 0 outside 2025–2028. */
  sbBase: number;
  sbRate: number;
  /** ACA (P:924-933): benchmark premium × IF × covered people (0: no premium this year), FPL × IF,
   *  and whether APTC applies (`acaNoSubsidy` off). */
  aca: { P: number; F: number; subsidy: boolean };
  frozen: Record<FrozenKind, number>;
}

export interface YearResiduals {
  T: number; B: number; Tr: number; R: number;
  avT: number; avTr: number; avR: number;
  /** Extra cash in (QCD beyond RMD, inherited and HSA flows, TIPS cash, HSA draws − penalty − retiree contribution). */
  cash: number;
  /** Pre-59½ penalty beyond earlyK × the pre-tax draw. */
  early: number;
  ord: number; pi: number; ltcg: number; nii: number;
  /** State tax beyond the model's state function at the reference inputs. */
  st: number;
}

export interface PlanConstants {
  years: YearConstants[];
  T0: number;
  B0: number;
  Tr0: number;
  R0: number;
  divYield: number;
  qualPct: number;
  exemptYield: number;
  exemptStatePct: number;
  distributePct: number;
  ordRate: number;
  ltcgRate: number;
  state: string;
  customStateRate: number;
  payTaxFromBrokerage: boolean;
  /** IF of the last row: the objective's deflator. */
  IFlast: number;
  /** Engine score minus the model's score of the same end balances (HSA, TIPS sleeve). */
  scoreOffset: number;
  /** Consistency of the frozen residuals with the engine: largest |Δ| of the cash identity in
   *  surplus years and of f(PI) against the engine's taxable Social Security. */
  checks: { cash: number; ss: number };
}

export function extractConstants(livePlan: Plan, proj: ProjectionResult): PlanConstants {
  const plan = resolveStrategy(livePlan);
  const a = plan.assumptions;
  const pfA = plan.portfolio.personA;
  const pfB = plan.portfolio.personB;
  const divYield = a.taxableDivYield ?? 0;
  const qualPct = a.taxableQualifiedPct ?? 0.8;
  const exemptYield = a.taxableExemptYield ?? 0;
  const exemptStatePct = a.taxableExemptStatePct ?? 1;
  const distributePct = a.taxableDistributePct ?? 0;
  const B0 = (pfA.taxableBasis ?? 0) + (pfB?.taxableBasis ?? 0);
  const { ordRate, ltcgRate } = taxAdjustedRates(a);
  const frame = householdAgeFrame(plan);
  const rIncome = resolveIncomeStreams(plan.incomeStreams, frame, a.inflation);
  const passingA = plan.personA.planThroughAge;
  const passingB = plan.personB?.planThroughAge;
  // RMD rate fallback for years the reference starts with no pre-tax (see rmdK below).
  const rmdStartA = rmdStartAgeForDob(plan.personA.dob);
  const rmdStartB = plan.personB ? rmdStartAgeForDob(plan.personB.dob) : rmdStartA;
  const trA0 = pfA.traditional, trB0 = pfB?.traditional ?? 0;
  const shareA0 = trA0 + trB0 > 0 ? trA0 / (trA0 + trB0) : plan.personB ? 0.5 : 1;
  const retireAgeA = plan.personA.retirementAge;
  const retireAgeB = plan.personB?.retirementAge ?? retireAgeA;

  const rows = proj.rows;
  const startYear = asOfYear();
  let basisBeg = B0;
  const checks = { cash: 0, ss: 0 };
  const years: YearConstants[] = rows.map((r: ProjectionRow, i) => {
    const aliveA = r.ageA <= passingA;
    const aliveB = r.ageB !== undefined && passingB !== undefined ? r.ageB <= passingB : false;
    const retiredA = r.ageA >= retireAgeA;
    const retiredB = r.ageB !== undefined ? r.ageB >= retireAgeB : retiredA;
    const eitherRetired = retiredA || retiredB;

    // Mirror of projection.ts sumIncomeStreams for the parts rows don't expose (pension, SS state share).
    let pension = 0, nonExemptSS = 0, exemptStream = 0;
    for (const { s, w, growthRate } of rIncome) {
      const eligible = s.whose === 'A' ? retiredA : s.whose === 'B' ? retiredB : eitherRetired;
      if (!eligible) continue;
      const f = streamFactor(w, r.ageA, r.ageB, aliveA, aliveB);
      if (f === 0) continue;
      const amount = s.annualAmount * f * Math.pow(1 + growthRate, i);
      if (s.type === 'SS') { nonExemptSS += amount * (s.stateTaxablePct ?? 1); continue; }
      const taxablePortion = amount * s.taxablePct;
      if (s.type === 'MuniBond') exemptStream += amount - taxablePortion;
      if (s.type === 'Pension' || s.type === 'Annuity') pension += taxablePortion * (s.stateTaxablePct ?? 1);
    }

    // Contributions by bucket (projection.ts bucketize): spousal IRA money bypasses contribSplit.
    const bucket = (pf: typeof pfA | undefined, contrib: number, spousal: number) => {
      if (!pf) return { tax: 0, trad: 0, roth: 0 };
      if (spousal > 0) return { tax: 0, trad: pf.spousalTarget === 'roth' ? 0 : spousal, roth: pf.spousalTarget === 'roth' ? spousal : 0 };
      return { tax: contrib * pf.contribSplit.taxable, trad: contrib * pf.contribSplit.traditional, roth: contrib * pf.contribSplit.roth };
    };
    const cA = bucket(pfA, r.contribA, r.spousalA);
    const cB = bucket(pfB, r.contribB, r.spousalB);
    const cTax = cA.tax + cB.tax;

    const gT = a.taxableReturn, gTr = a.tradReturn, gR = a.rothReturn;
    const annualDiv = eitherRetired ? r.begTaxable * divYield : 0;
    const exemptInt = eitherRetired ? r.begTaxable * exemptYield : 0;
    const distCash = (annualDiv + exemptInt) * distributePct;
    const taxAvail = Math.max(0, r.begTaxable * (1 + gT) + cTax - distCash);
    const basisStart = basisBeg;
    const preBasis = basisBeg + cTax + (annualDiv - annualDiv * distributePct) + (exemptInt - exemptInt * distributePct);
    const gf = taxAvail > 0 ? Math.max(0, Math.min(1, 1 - preBasis / taxAvail)) : 0;
    basisBeg = r.endTaxableBasis;

    const n59h = (aliveA && past59Half(plan.personA.dob, r.ageA) ? 1 : 0)
      + (aliveB && plan.personB && r.ageB !== undefined && past59Half(plan.personB.dob, r.ageB) ? 1 : 0);
    const filerAge = r.filingStatus === 'Single' && !aliveA && aliveB && r.ageB !== undefined ? r.ageB : r.ageA;
    const sbBase = seniorBonusDeduction(r.filingStatus, filerAge, r.ageB, 0, startYear + i);
    const sbRate = (sbBase / SENIOR_BONUS_PER_PERSON) * SENIOR_BONUS_PHASEOUT_RATE;

    // Exact at the reference when it holds pre-tax. When the reference has emptied pre-tax the ratio
    // is undefined, and 0 would tell the model a re-filled pre-tax balance carries no RMD (P3.1:
    // H-owned, residual $55K at 91). Fallback: the engine's rule (P:611-614) on the plan's starting
    // owner split, the survivor owning everything after a death.
    const rmdK = r.begTraditional > 0.01 ? r.rmd / r.begTraditional : (() => {
      const shareA = !aliveA ? 0 : !aliveB ? 1 : shareA0;
      const kA = aliveA && r.ageA >= rmdStartA ? shareA / rmdDivisor(r.ageA) : 0;
      const kB = aliveB && r.ageB !== undefined && r.ageB >= rmdStartB ? (1 - shareA) / rmdDivisor(r.ageB) : 0;
      return kA + kB;
    })();
    const resid = residuals(plan, r, {
      gf, gT, gTr: a.tradReturn, gR: a.rothReturn, eitherRetired, divYield, qualPct, exemptYield, exemptStatePct, distributePct,
      basisBeg: basisStart, cTax, cTrad: cA.trad + cB.trad, cRoth: cA.roth + cB.roth,
      pension, nonExemptSS, numPersons: (aliveA ? 1 : 0) + (aliveB ? 1 : 0),
      n65: (aliveA && r.ageA >= 65 ? 1 : 0) + (aliveB && r.ageB !== undefined && r.ageB >= 65 ? 1 : 0),
      n59h,
      calYear: startYear + i,
    }, checks);

    // Frozen quantities, recomputed from the row exactly as the engine does.
    const rmdIncome = r.rmd;
    const pi = r.otherIncomeTaxable + r.exemptInterest + r.wdTrd + rmdIncome + r.rothConv + annualDiv + r.wdTax * gf + 0.5 * r.totalSS;
    const taxableSS = taxableSocialSecurity(pi, r.totalSS, r.filingStatus);
    const ordTax = federalOrdinaryTax(Math.max(0, r.ordIncome - r.stdDeduction), r.filingStatus, r.inflationFactor);

    return {
      i,
      calYear: startYear + i,
      ageA: r.ageA,
      ageB: r.ageB,
      IF: r.inflationFactor,
      fs: r.filingStatus,
      eitherRetired,
      ref: {
        wT: r.wdTax, wTr: r.wdTrd, wR: r.wdRth, cv: r.rothConv, taxFromBrok: r.taxFromBrokerage,
        // Year-end residual (P:1243-1246), frozen cash flows included.
        deficit: Math.max(0, -(r.totalSS + r.otherIncome + r.distributedCash + r.rmd + r.wdTax + r.wdTrd + r.wdRth
          - r.netSpend - r.fedTax - r.stateTaxAmt - r.irmaa - r.niit - r.acaPremium - r.earlyWdPenalty + resid.cash)),
        acaMagi: r.acaMagi,
      },
      stdD: r.stdDeduction - r.seniorBonus,
      ss: r.totalSS,
      otherGross: r.otherIncome,
      otherTaxable: r.otherIncomeTaxable,
      otherNonExempt: r.otherIncomeNonExempt,
      pension,
      nonExemptSS,
      exemptStream,
      spend: r.netSpend,
      cTax,
      cTrad: cA.trad + cB.trad,
      cRoth: cA.roth + cB.roth,
      gT, gTr, gR,
      rmdK,
      gf,
      earlyK: r.earlyWdRate,
      numPersons: (aliveA ? 1 : 0) + (aliveB ? 1 : 0),
      n65: (aliveA && r.ageA >= 65 ? 1 : 0) + (aliveB && r.ageB !== undefined && r.ageB >= 65 ? 1 : 0),
      n59h,
      resid,
      sbBase,
      sbRate,
      aca: {
        P: !a.modelACA || a.acaBenchmarkPremium <= 0 ? 0 : a.acaBenchmarkPremium * r.inflationFactor * (
          (aliveA && r.ageA >= (a.acaStartAgeA ?? retireAgeA) && r.ageA < 65 ? 1 : 0)
          + (aliveB && r.ageB !== undefined && r.ageB >= (a.acaStartAgeB ?? retireAgeB) && r.ageB < 65 ? 1 : 0)),
        F: federalPovertyLevel(a.acaHouseholdSize) * r.inflationFactor,
        subsidy: !a.acaNoSubsidy,
      },
      frozen: {
        taxableSS,
        ltcgTax: r.fedTax - ordTax,
        irmaa: r.irmaa,
        niit: r.niit,
        seniorBonus: r.seniorBonus,
        aca: r.acaPremium,
        stateTax: r.stateTaxAmt,
      },
    };
  });

  const first = rows[0];
  const last = rows[rows.length - 1];
  const basisEnd = Math.min(last.endTaxableBasis, last.endTaxable);
  const rawEnd = (last.endRoth + basisEnd + (last.endTaxable - basisEnd) * (1 - ltcgRate) + last.endTraditional * (1 - ordRate)) / last.inflationFactor;
  return {
    years,
    T0: first.begTaxable,
    B0,
    Tr0: first.begTraditional,
    R0: first.begRoth,
    divYield, qualPct, exemptYield, exemptStatePct, distributePct,
    ordRate, ltcgRate,
    state: plan.state,
    customStateRate: plan.customStateTaxRate ?? 0,
    payTaxFromBrokerage: plan.payTaxFromBrokerage ?? false,
    IFlast: rows[rows.length - 1].inflationFactor,
    scoreOffset: proj.endTaxAdjustedReal - rawEnd,
    checks,
  };
}

interface ResidInputs {
  gf: number; gT: number; gTr: number; gR: number; eitherRetired: boolean;
  divYield: number; qualPct: number; exemptYield: number; exemptStatePct: number; distributePct: number;
  basisBeg: number; cTax: number; cTrad: number; cRoth: number;
  pension: number; nonExemptSS: number; numPersons: number; n65: number; n59h: number; calYear: number;
}

/** One year's frozen residuals: the engine row minus the model's own formula at the row's
 *  realized decisions. The formulas mirror `buildModel` (balances, cash, income rows). */
function residuals(plan: Plan, r: ProjectionRow, x: ResidInputs, checks: { cash: number; ss: number }): YearResiduals {
  const ret = x.eitherRetired ? 1 : 0;
  const T = r.begTaxable, Tr = r.begTraditional, R = r.begRoth;
  const annualDiv = x.divYield * ret * T;
  const ordDiv = (1 - x.qualPct) * x.divYield * ret * T;
  const qualDiv = x.qualPct * x.divYield * ret * T;
  const exemptInt = x.exemptYield * ret * T;
  const dist = x.distributePct * (x.divYield + x.exemptYield) * ret * T;
  const basisAdd = (x.divYield + x.exemptYield) * T - dist;
  const sur = r.cashSurplus;

  // Balances (model rows balT/balB/balTr/balR) and same-year availability (avT/avTr/avR).
  const tPre = T * (1 + x.gT) - dist + x.cTax;
  const trPre = Tr * (1 + x.gTr) - r.rmd + x.cTrad;
  const rPre = R * (1 + x.gR) + x.cRoth;
  const resT = r.endTaxable - (tPre - r.wdTax + sur);
  const resB = r.endTaxableBasis - (x.basisBeg + basisAdd - (1 - x.gf) * r.wdTax + sur + x.cTax);
  const resTr = r.endTraditional - (trPre - r.wdTrd - r.rothConv);
  const resR = r.endRoth - (rPre - r.wdRth + r.rothConv);

  // Cash the engine receives that the model's cash row does not (P:1239-1242).
  const cash = r.qcdBeyondRmd + r.lumpSumOrdinaryIncome + r.lumpSumForcedRothDist + r.hsaQualifiedWD + r.tipsCash
    + r.hsaReimbursed + r.hsaNonQualWD - r.hsaPenalty - r.hsaContribRet;
  // The pre-59½ penalty is paid like a tax (P: taxBurden). The model charges earlyK per pre-tax dollar; the
  // rest (inherited exemption, Roth beyond the basis, the reroute's kink) is this residual.
  const early = r.earlyWdPenalty - r.earlyWdRate * r.wdTrd;
  const modelResidual = r.totalSS + r.otherIncome + dist + r.rmd + r.wdTax + r.wdTrd + r.wdRth
    - r.netSpend - r.fedTax - r.stateTaxAmt - r.irmaa - r.niit - r.acaPremium - r.earlyWdPenalty;
  if (r.cashSurplus > 0) checks.cash = Math.max(checks.cash, Math.abs(modelResidual + cash - r.cashSurplus));

  // Income channels. The engine's taxable SS follows from its ACA MAGI (P:1432).
  const tSS = r.ordIncome + r.ltcg + r.exemptInterest + r.totalSS - r.acaMagi;
  const ord = r.ordIncome - (tSS + r.otherIncomeTaxable + r.wdTrd + r.rmd + r.rothConv + ordDiv);
  const rmdIncomeExtra = r.qcdTaxable - (r.qcd - r.qcdBeyondRmd);
  const pi = rmdIncomeExtra + r.lumpSumOrdinaryIncome + r.tipsGain + r.hsaNonQualWD - r.hsaContribRet + r.tipsOrdInc;
  const piModel = r.otherIncomeTaxable + r.exemptInterest + r.wdTrd + r.rmd + r.rothConv + annualDiv + x.gf * r.wdTax + 0.5 * r.totalSS;
  if (r.totalSS > 0) checks.ss = Math.max(checks.ss, Math.abs(taxableSocialSecurity(piModel + pi, r.totalSS, r.filingStatus) - tSS));
  const gainsModel = x.gf * r.wdTax + qualDiv;
  const ltcg = r.ltcg - gainsModel;
  // NII uses gains before any HSA deduction spill (P:999): wdTax·gf + qualified dividends + TIPS gain.
  const nii = gainsModel + r.tipsGain + r.tipsOrdInc - r.ltcg;

  // State: the engine's own function on the model's inputs at the reference (stateTax.ts:139). No
  // federalAgi: the model has no IL §204(g) cap (a cliff; documented relaxation, PS.4), so the
  // exemption the engine denies above the cap stays in resid.st, frozen at the reference.
  const stModel = stateTax(plan.state, r.otherIncomeNonExempt + exemptInt * x.exemptStatePct + ordDiv + r.ltcg,
    x.pension + r.wdTrd + r.rmd + r.rothConv, x.numPersons, r.inflationFactor, x.n65, plan.customStateTaxRate, x.nonExemptSS, 0, x.calYear,
    { numPast59Half: x.n59h });

  return {
    T: resT, B: resB, Tr: resTr, R: resR,
    avT: Math.max(0, r.wdTax - tPre), avTr: Math.max(0, r.wdTrd + r.rothConv - trPre), avR: Math.max(0, r.wdRth - r.rothConv - rPre),
    cash, early, ord, pi, ltcg, nii, st: r.stateTaxAmt - stModel,
  };
}
