import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import type { Plan } from '../../schemas/plan';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import { optimizeStrategy } from '../optimizer';
import { optimizerInput } from '../strategy/optimizerInput';
import { runProjection } from '../projection';
import { handPlan, yearlyPolicy } from '../__golden/lpFidelityCases';
import { amortizationEstimate, spendScale, spendTol } from './goals/spend';
import { loadHighs, setHighsLoader } from './propose/lp/solve';
import { nodeHighsLoader } from './propose/lp/highsNode';
import { crudeReference } from './propose/lp/passes';
import { spendPasses } from './propose/lp/spendPasses';

/** v2 outer goals (P4.1–P4.2), opt tier. */

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

const live = (id: string): Plan => fullScenarios().find((s) => s.id === id)!.plan();
/** v1's recorded core Max Spending results (P0.10). */
const V1_CORE: Array<{ scenarioId: string; goal: string; spend: number | null }> =
  JSON.parse(readFileSync('docs/optimizer-confidence/scorecard/v1-core.json', 'utf8'));
const v1Spend = (id: string): number => V1_CORE.find((r) => r.scenarioId === id && r.goal === 'max-sustainable-spending')!.spend!;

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

  it('LP spend passes from the amortization level: converge, engine-scored, near v1 (D)', () => {
    const plan = optimizerInput(live('D'));
    const { scaleTo } = spendScale(plan);
    const r = spendPasses(highs, scaleTo, { spend: amortizationEstimate(plan), policy: crudeReference(plan) }, 0);
    expect(r.stop).toBe('converged');
    for (const c of r.candidates) {
      const proj = runProjection(scaleTo(c.spend), { policy: c.policy });
      expect(proj.endTaxAdjustedReal).toBe(c.proj.endTaxAdjustedReal);
      expect(c.feasible).toBe(!proj.ranOut && proj.endTaxAdjustedReal >= 0);
    }
    expect(r.candidates[r.candidates.length - 1].spend).toBeGreaterThan(v1Spend('D') * 0.99);
  });

  it('LP spend passes on a hand plan with a legacy target: converge, the engine lands near the floor', () => {
    const plan = handPlan({ age: 66, years: 7, ss: 30_000, spend: 60_000, traditional: 600_000, roth: 100_000 });
    const policy = yearlyPolicy(66, [0, 0, 0, 0, 0, 0, 0], [0.3, 0.5, 0.2]);
    const legacy = runProjection(plan, { policy }).endTaxAdjustedReal * 0.5;
    const { scaleTo } = spendScale(plan);
    const r = spendPasses(highs, scaleTo, { spend: 60_000, policy }, legacy);
    expect(r.stop).toBe('converged');
    expect(r.candidates.length).toBe(r.passes.length);
    const last = r.passes[r.passes.length - 1];
    expect(Math.abs(last.proposed - last.at)).toBeLessThan(spendTol(last.proposed));
    expect(r.passes[0].proposed).toBeGreaterThan(60_000);
    // The model holds the legacy row tight.
    expect(Math.abs(last.margin)).toBeLessThan(0.01 * legacy);
  });
});
