/** Spec §8 fidelity on v1's optimizer output for the class fixtures (P2.3). Opt tier: v1 runs once
 *  per (plan, goal) via optimizeCached; the model check itself is milliseconds. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import type { Plan } from '../../../../schemas/plan';
import type { UserGoal } from '../../../recommender';
import { pinDate, unpinDate } from '../../../__regression__/snapshotUtil';
import { optimizeCached } from '../../../__testutil__/optimizeCached';
import {
  planB_largeTradSingle, planD_singleFIRE, planF_allTradCouple, planH_survivorMidPlan, planK_wideAgeGap, planO_largePension,
} from '../../../__golden/plans';
import { loadHighs, setHighsLoader } from './solve';
import { nodeHighsLoader } from './highsNode';
import { fidelity } from './fidelity';

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

const scaleSpend = (p: Plan, s: number): Plan => ({ ...p, expenseStreams: p.expenseStreams.map((e) => ({ ...e, annualAmount: e.annualAmount * s })) });

const CASES: Array<[string, () => Plan, UserGoal]> = [
  ['B', planB_largeTradSingle, 'max-end-balance'],
  ['F', planF_allTradCouple, 'max-end-balance'],
  ['H', planH_survivorMidPlan, 'max-end-balance'],
  ['K', planK_wideAgeGap, 'max-end-balance'],
  ['O', planO_largePension, 'max-end-balance'],
  ['D', planD_singleFIRE, 'max-sustainable-spending'],
];

describe('LP fidelity on v1 optimizer output (class fixtures)', () => {
  for (const [name, mk, goal] of CASES) {
    it(`${name} · ${goal}`, () => {
      const plan = mk();
      const res = optimizeCached(plan, goal, { useNelderMead: true, engine: 'v1' });
      const evalPlan = goal === 'max-sustainable-spending' ? scaleSpend(plan, res.solvedSpendingMultiplier ?? 1) : plan;
      const f = fidelity(highs, evalPlan, res.policy);
      expect(f.status).toBe('optimal');
      expect(f.pass, JSON.stringify(f.worst)).toBe(true);
    }, 120_000);
  }
});
