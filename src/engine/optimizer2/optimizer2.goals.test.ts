import { afterAll, describe, expect, it } from 'vitest';
import type { Plan } from '../../schemas/plan';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import { optimizeStrategy } from '../optimizer';
import { optimizerInput } from '../strategy/optimizerInput';
import { amortizationEstimate } from './goals/spend';

/** v2 outer goals (P4.1–P4.2), opt tier. */

pinDate();
afterAll(unpinDate);

const live = (id: string): Plan => fullScenarios().find((s) => s.id === id)!.plan();

/** v1's opening level, read from its first progress message and stopped right there. */
function v1AmortizationLevel(plan: Plan): number {
  const STOP = new Error('stop');
  let msg = '';
  try {
    optimizeStrategy(plan, 'max-sustainable-spending', { onProgress: (_f, m) => { msg = m ?? ''; throw STOP; } });
  } catch (e) {
    if (e !== STOP) throw e;
  }
  const m = /^Testing \$([\d,]+)\/yr \(amortization seed\)/.exec(msg);
  if (!m) throw new Error(`unexpected first message: ${msg}`);
  return Number(m[1].replace(/,/g, ''));
}

describe('Max Spending', { timeout: 300_000 }, () => {
  it('amortization estimate matches v1 (no customPolicy: legacy, HSA, TIPS, QCD, zero-expense)', () => {
    const ids = ['D', 'O-owned', 'P', 'R', 'M-couple-tradHeavy-r60-ss67-flat-NY-tips-L0-owned',
      'M-coupleDeath-tradHeavy-r65-ssnone-flat-NONE-qcd-L25pct-owned', 'M-single-tight-r60-ssnone-high-CUSTOM-hsa-L25pct-owned'];
    const plans = ids.map(live);
    plans.push({ ...live('D'), expenseStreams: [] });
    for (const p of plans) {
      expect(p.customPolicy).toBeUndefined();
      const legacy = p.assumptions.legacyTargetTaxAdjReal ?? 0;
      expect(Math.round(amortizationEstimate(optimizerInput(p), legacy))).toBe(v1AmortizationLevel(p));
    }
  });
});
