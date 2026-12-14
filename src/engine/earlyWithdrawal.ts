import { asOfYear } from './asOf';
/** 10% additional tax on early distributions (IRC §72(t)): pre-tax IRA money, and the part of a Roth
 *  draw that is earnings or conversions under five years old, taken before the owner is 59½. Exceptions
 *  (rule of 55, substantially equal payments, disability, ...) are not modeled. */
export const EARLY_WD_PENALTY_RATE = 0.10;

/** Years a converted amount stays subject to the penalty before 59½ (each conversion has its own clock). */
export const ROTH_CONVERSION_SEASONING_YEARS = 5;

/** True when the person's draws this calendar year are free of the penalty. Year-granular, like
 *  `qcdEligible` for 70½: someone turning 59 in a year reaches 59½ in it when born January–June, and the
 *  engine treats that whole year as unlocked. */
export function past59Half(dob: string, age: number): boolean {
  if (age >= 60) return true;
  if (age < 59) return false;
  const month = parseInt(dob.slice(5, 7), 10);
  return month <= 6;
}

/** True when a projection row draws money that pays the penalty (above $1 of dust). The optimizer's
 *  "avoid early withdrawals" rule and the scorecard contract both read this, so the check is the engine's
 *  own: per person, with the over-59½-owner reroute, the inherited exemption and the Roth basis. */
export const drawsEarly = (r: { earlyWdPreTax: number; earlyWdRoth: number }): boolean =>
  r.earlyWdPreTax > 1 || r.earlyWdRoth > 1;

/** Plan shape `earlyLockAge` reads (structural, so the flat Plan type need not be imported here). */
interface EarlyLockPlan {
  allowEarlyWithdrawals?: boolean;
  personA: { dob: string; planThroughAge: number };
  personB?: { dob: string; planThroughAge: number };
  portfolio: {
    personA: EarlyLockPortfolio;
    personB?: EarlyLockPortfolio;
  };
}
interface EarlyLockPortfolio {
  traditional: number;
  annualContribution: number;
  contribSplit: { traditional: number };
  spousalContribution?: number;
  spousalTarget?: string;
}

/** Undefined when the plan allows early withdrawals (no lock). Otherwise Person A's age at the first
 *  year in which some living owner of pre-tax money is past 59½: every year before it is fully locked
 *  (any pre-tax draw pays the penalty), so the optimizer may hold pre-tax shares there at 0. Later years
 *  (one spouse past 59½, Roth beyond the basis) are left to `drawsEarly` on the projection. A person
 *  owns pre-tax money when they start with some or contribute to it; a survivor holds the rolled-over
 *  IRA. The start year is the projection's (calendar year now). */
export function earlyLockAge(plan: EarlyLockPlan): number | undefined {
  if (plan.allowEarlyWithdrawals) return undefined;
  const year = asOfYear();
  const startA = year - parseInt(plan.personA.dob.slice(0, 4), 10);
  const startB = plan.personB ? year - parseInt(plan.personB.dob.slice(0, 4), 10) : undefined;
  const owns = (pf?: EarlyLockPortfolio) => !!pf && (pf.traditional > 0
    || pf.annualContribution * pf.contribSplit.traditional > 0
    || ((pf.spousalContribution ?? 0) > 0 && pf.spousalTarget !== 'roth'));
  const ownsA = owns(plan.portfolio.personA), ownsB = !!plan.personB && owns(plan.portfolio.personB);
  const through = Math.max(plan.personA.planThroughAge,
    plan.personB && startB !== undefined ? plan.personB.planThroughAge + startA - startB : -Infinity);
  for (let ageA = startA; ageA <= through; ageA++) {
    const ageB = startB !== undefined ? startB + ageA - startA : undefined;
    const aliveA = ageA <= plan.personA.planThroughAge;
    const aliveB = !!plan.personB && ageB !== undefined && ageB <= plan.personB.planThroughAge;
    const holdsA = aliveA && (ownsA || (ownsB && !aliveB));
    const holdsB = aliveB && (ownsB || (ownsA && !aliveA));
    const locked = (holdsA || holdsB)
      && !(holdsA && past59Half(plan.personA.dob, ageA))
      && !(holdsB && past59Half(plan.personB!.dob, ageB!));
    if (!locked) return ageA;
  }
  return through + 1;
}
