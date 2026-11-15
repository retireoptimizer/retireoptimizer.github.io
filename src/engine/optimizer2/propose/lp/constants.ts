/** Per-year constants for the LP (spec §5, §5.3), taken from the plan and a reference projection.
 *
 *  Policy-independent constants (inflation, Social Security, streams, spending, contributions,
 *  deductions, brackets) are the engine's own values for each row. Linearization constants (gain
 *  fraction, RMD rate per pre-tax dollar) are fixed from the reference rows and refreshed per pass.
 *  `frozen` holds quantities the model does not compute yet: they enter as the reference row's
 *  values (D8), and `frozenKinds` records which ones a model uses. */
import type { Plan } from '../../../../schemas/plan';
import type { ProjectionResult, ProjectionRow } from '../../../projection';
import type { FilingStatus } from '../../../filingStatus';
import { householdAgeFrame, resolveIncomeStreams, streamFactor } from '../../../streamWindow';
import { federalOrdinaryTax, seniorBonusDeduction, taxableSocialSecurity } from '../../../tax';
import { SENIOR_BONUS_PER_PERSON, SENIOR_BONUS_PHASEOUT_RATE } from '../../../taxConstants';
import { taxAdjustedRates } from '../../../taxAdjusted';
import { resolveStrategy } from '../../../strategy/resultSettings';
import { resolveTipsLadder } from '../../../tipsLadder';

/** Quantities that enter as reference-row constants until the model covers them. */
export type FrozenKind = 'taxableSS' | 'ltcgTax' | 'irmaa' | 'niit' | 'seniorBonus' | 'aca' | 'stateTax';

export interface YearConstants {
  i: number;
  ageA: number;
  ageB?: number;
  IF: number;
  fs: FilingStatus;
  /** Either person retired: decisions exist, dividends are taxed, conversions allowed. */
  eitherRetired: boolean;
  /** Draws, conversion and cash as realized by the reference (fixed in years without decisions). */
  ref: { wT: number; wTr: number; wR: number; cv: number; taxFromBrok: number;
    /** Cash the year did not fund (−residual when negative): sub-cent top-up drift or a shortfall. */
    deficit: number };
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
  numPersons: number;
  n65: number;
  /** Senior bonus at MAGI 0 and its phase-out slope per $ of MAGI over the threshold, from the
   *  engine's own call (P:672, 982), so the eligible count copies Appendix A.2 (a dead spouse's age
   *  still counts; a Single survivor B is passed as both filer and spouse). 0 outside 2025–2028. */
  sbBase: number;
  sbRate: number;
  frozen: Record<FrozenKind, number>;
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
}

/** Features the M2 model cannot represent even with frozen constants yet (they move balances). */
export function unsupportedFeatures(plan: Plan): string[] {
  const out: string[] = [];
  const pfs = [plan.portfolio.personA, plan.portfolio.personB].filter((p) => p !== undefined);
  if (pfs.some((p) => (p.hsa ?? 0) > 0 || (p.hsaContribution ?? 0) > 0)) out.push('hsa');
  if (resolveTipsLadder(plan.portfolio, new Date().getFullYear())) out.push('tips');
  if ((plan.lumpSumEvents ?? []).length > 0) out.push('lumpSum');
  if (plan.expenseStreams.some((e) => e.category === 'charitable')) out.push('charitable');
  return out;
}

export function extractConstants(livePlan: Plan, proj: ProjectionResult): PlanConstants {
  const bad = unsupportedFeatures(livePlan);
  if (bad.length) throw new Error(`LP constants: unsupported features ${bad.join(', ')}`);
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
  const retireAgeA = plan.personA.retirementAge;
  const retireAgeB = plan.personB?.retirementAge ?? retireAgeA;

  const rows = proj.rows;
  const startYear = new Date().getFullYear();
  let basisBeg = B0;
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
    const preBasis = basisBeg + cTax + (annualDiv - annualDiv * distributePct) + (exemptInt - exemptInt * distributePct);
    const gf = taxAvail > 0 ? Math.max(0, Math.min(1, 1 - preBasis / taxAvail)) : 0;
    basisBeg = r.endTaxableBasis;

    const filerAge = r.filingStatus === 'Single' && !aliveA && aliveB && r.ageB !== undefined ? r.ageB : r.ageA;
    const sbBase = seniorBonusDeduction(r.filingStatus, filerAge, r.ageB, 0, startYear + i);
    const sbRate = (sbBase / SENIOR_BONUS_PER_PERSON) * SENIOR_BONUS_PHASEOUT_RATE;

    const rmdK = r.begTraditional > 0 ? r.rmd / r.begTraditional : 0;

    // Frozen quantities, recomputed from the row exactly as the engine does.
    const rmdIncome = r.rmd;
    const pi = r.otherIncomeTaxable + r.exemptInterest + r.wdTrd + rmdIncome + r.rothConv + annualDiv + r.wdTax * gf + 0.5 * r.totalSS;
    const taxableSS = taxableSocialSecurity(pi, r.totalSS, r.filingStatus);
    const ordTax = federalOrdinaryTax(Math.max(0, r.ordIncome - r.stdDeduction), r.filingStatus, r.inflationFactor);

    return {
      i,
      ageA: r.ageA,
      ageB: r.ageB,
      IF: r.inflationFactor,
      fs: r.filingStatus,
      eitherRetired,
      ref: {
        wT: r.wdTax, wTr: r.wdTrd, wR: r.wdRth, cv: r.rothConv, taxFromBrok: r.taxFromBrokerage,
        // Year-end residual (P:1243-1246) for the supported class (no lump sums, HSA, TIPS, QCD).
        deficit: Math.max(0, -(r.totalSS + r.otherIncome + r.distributedCash + r.rmd + r.wdTax + r.wdTrd + r.wdRth
          - r.netSpend - r.fedTax - r.stateTaxAmt - r.irmaa - r.niit - r.acaPremium)),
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
      numPersons: (aliveA ? 1 : 0) + (aliveB ? 1 : 0),
      n65: (aliveA && r.ageA >= 65 ? 1 : 0) + (aliveB && r.ageB !== undefined && r.ageB >= 65 ? 1 : 0),
      sbBase,
      sbRate,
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
  };
}
