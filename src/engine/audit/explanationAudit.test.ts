import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { importPlanFromJSON } from '../../storage/exportImport';
import { optimizerView } from '../strategy/savedPlan';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { claimOf, verdictOf } from './explanationAudit';
import { attributeYears } from '../explain/attribution';

/** The audit's own measurement on a plan whose drivers are known (explain/acaContext.test.ts): v2's
 *  schedule converts to $108 under the 400% FPL ACA cliff at 60 and converts nothing in the Medicaid
 *  range at 61–67. Fast tier: a handful of projections. */

pinDate();
afterAll(unpinDate);

const imp = importPlanFromJSON(readFileSync(new URL('../__fixtures__/exports/aca-early-retiree.json', import.meta.url), 'utf8'));
if (!imp.ok || !imp.plan) throw new Error(imp.error);
imp.plan.strategy.optimizer.optimizerDecidesConversions = true;
const w = (fromAge: number, toAge: number, t: number, tr: number, convAmt: number): BlendWindow =>
  ({ fromAge, toAge, pctTaxable: t, pctTraditional: tr, pctRoth: 1 - t - tr, convAmt });
const plan: Plan = {
  ...optimizerView(imp.plan),
  customPolicy: {
    source: 'optimizer', goal: 'max-end-balance', windows: [
      w(60, 60, 1, 0, 42_844), w(61, 63, 0.028075974528888204, 0.6358905432956741, 0),
      w(64, 64, 0.024263378839237588, 0.634732354681191, 0), w(65, 66, 0, 0.6559730157130582, 0),
      w(67, 67, 0, 0.6510409492686597, 0),
      w(68, 72, 0, 0.625, 95_000), w(73, 93, 0, 0.625, 0),
    ],
  },
};
const attribution = attributeYears(plan);
const at = (age: number) => attribution.get(age)!;

describe('explanation audit measurement', () => {
  it('age 60 binds on the ACA cliff', () => {
    const m = at(60).measured;
    expect(m.kind).toBe('binding');
    if (m.kind === 'binding') expect(m.driver).toBe('aca');
  });

  it('a Medicaid-range year that converts nothing names ACA as the cost of converting', () => {
    const m = at(63).measured;
    expect(m).toEqual({ kind: 'zero-cost', driver: 'aca' });
  });

  it('verdicts: a matching claim is ok, a generic one where a driver binds is missed', () => {
    const m = at(60).measured;
    expect(verdictOf(m, { kind: 'driver', driver: 'aca' })).toBe('ok');
    expect(verdictOf(m, { kind: 'generic' })).toBe('missed');
    expect(verdictOf(m, { kind: 'driver', driver: 'bracket' })).toBe('wrong-driver');
    expect(verdictOf({ kind: 'interior' }, { kind: 'driver', driver: 'bracket' })).toBe('overclaim');
    expect(verdictOf(m, { kind: 'interior' })).toBe('wrong-driver');
  });

  it('claims are read from the note the app shows', () => {
    const note = (code: string, text: string) => ({ year: 1, ageA: 60, code, severity: 'info', binding: true, text }) as Parameters<typeof claimOf>[0];
    expect(claimOf(note('conv-bracket-headroom', ''), true)).toEqual({ kind: 'driver', driver: 'bracket' });
    expect(claimOf(note('conv-optimizer-policy', 'stopped where ACA premiums jump'), true)).toEqual({ kind: 'driver', driver: 'aca' });
    expect(claimOf(note('conv-optimizer-policy', 'stopped where the next Medicare IRMAA tier begins'), true)).toEqual({ kind: 'driver', driver: 'irmaa' });
    expect(claimOf(note('conv-optimizer-policy', 'No tax threshold sits at this amount'), true)).toEqual({ kind: 'interior' });
    expect(claimOf(note('conv-optimizer-policy', 'as part of its multi-year schedule'), true)).toEqual({ kind: 'generic' });
    expect(claimOf(note('conv-bracket-headroom', ''), false)).toEqual({ kind: 'mode' });
  });
});
