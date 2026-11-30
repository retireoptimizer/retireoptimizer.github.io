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
