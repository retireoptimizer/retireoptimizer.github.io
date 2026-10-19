import { readFileSync } from 'node:fs';
import type { Plan } from '../../schemas/plan';
import { importPlanFromJSON } from '../../storage/exportImport';
import { optimizerView } from '../strategy/savedPlan';
import { shiftRetirementAge } from '../retirementAgeShift';

/** A real exported plan that exposed the optimizer's bracket-landing gap: single filer, 0% returns
 *  and inflation, $1.9M pre-tax, $424K Roth, $180K taxable, SS $48K at 70, 5% flat state tax.
 *  With flat returns only the tax rate each dollar pays matters, so the optimum is close to level
 *  taxable income and any year above a lower-rate year is measurable money on the table.
 *  `retireAge` defaults to 58, the age the Earliest Retire goal solved to. Pin the date
 *  (snapshotUtil.pinDate) in tests: ages derive from the current year. */
export function zeroReturnSingle(retireAge = 58): Plan {
  const imp = importPlanFromJSON(readFileSync('src/engine/__fixtures__/exports/zero-return-single.json', 'utf8'));
  if (!imp.ok || !imp.plan) throw new Error(imp.error);
  return shiftRetirementAge(optimizerView(imp.plan), retireAge);
}
