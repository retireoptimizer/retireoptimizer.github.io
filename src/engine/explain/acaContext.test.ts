import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import { importPlanFromJSON } from '../../storage/exportImport';
import { optimizerView } from '../strategy/savedPlan';
import { runProjection } from '../projection';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { attributeConversionNotes } from './yearDecisions';
import { acaEdge, acaYear } from './acaContext';
import { attributeYears } from './attribution';
import { bracketCliffRule } from './rules/bracketCliff';
import { explainPolicy } from './optimizerRationale';
import type { OptimizeResult } from '../optimizer';

/** Explanations name the driver the optimizer priced (user report 2026-12-04): a couple retiring at
 *  60/57 with ACA modeled and no Social Security. v2 converts at 60 up to the 400% FPL cliff, keeps
 *  61–67 in the Medicaid range, and resumes at 68 when nobody is on ACA coverage. The windows below
 *  are v2's shipped schedule for 60–67 (re-derived 2026-12-07 on the 2025 poverty guidelines), so
 *  this stays a fast-tier test (no optimizer run). */

pinDate();
afterAll(unpinDate);

const raw = readFileSync(new URL('../__fixtures__/exports/aca-early-retiree.json', import.meta.url), 'utf8');
const imported = importPlanFromJSON(raw);
if (!imported.ok || !imported.plan) throw new Error(imported.error);
const saved = imported.plan;
saved.strategy.optimizer.optimizerDecidesConversions = true;

const w = (fromAge: number, toAge: number, t: number, tr: number, convAmt: number): BlendWindow =>
  ({ fromAge, toAge, pctTaxable: t, pctTraditional: tr, pctRoth: 1 - t - tr, convAmt });
const windows: BlendWindow[] = [
  w(60, 60, 1, 0, 42_844),
  w(61, 63, 0.028075974528888204, 0.6358905432956741, 0),
  w(64, 64, 0.024263378839237588, 0.634732354681191, 0),
  w(65, 66, 0, 0.6559730157130582, 0),
  w(67, 67, 0, 0.6510409492686597, 0),
  w(68, 72, 0, 0.625, 95_000),
  w(73, 93, 0, 0.625, 0),
];
const plan: Plan = { ...optimizerView(saved), customPolicy: { windows, source: 'optimizer', goal: 'max-end-balance' } };
const proj = runProjection(plan, { explain: true });
const notes = attributeConversionNotes(proj.decisionNotes, 'optimizer', { plan, rows: proj.rows, attribution: attributeYears(plan) });
const note = (age: number, code: string) => notes.find((n) => n.ageA === age && n.code === code)?.text ?? '';
const row = (age: number) => proj.rows.find((r) => r.ageA === age)!;

describe('explanations match the ACA trade-off the optimizer made', () => {
  it('fixture reproduces the schedule: 60 sits just under the cliff, 61–67 inside the Medicaid range', () => {
    expect(acaEdge(acaYear(plan, row(60))!)?.kind).toBe('cliff');
    for (let a = 61; a <= 67; a++) expect(acaYear(plan, row(a))?.zone).toBe('medicaid');
    expect(acaYear(plan, row(68))).toBeNull();
  });

  it('a converting ACA year names the cliff it stopped at, not RMD/IRMAA', () => {
    const t = note(60, 'conv-optimizer-policy');
    expect(t).toContain('ACA premiums jump');
    expect(t).toContain('400% FPL subsidy cliff');
    expect(t).not.toContain('RMD pressure');
  });

  it('a paused ACA year says the Medicaid range keeps the premium at $0', () => {
    for (let a = 61; a <= 67; a++) expect(note(a, 'conv-policy-zero')).toContain('Medicaid range');
  });

  it('after ACA ends the note still states a measured reason, never the unverified multi-year one', () => {
    const t = note(68, 'conv-optimizer-policy');
    expect(t).not.toContain('multi-year');
    expect(t).not.toContain('ACA');
  });

  it('bracket-jump insight neither blames Social Security nor advises the conversions the optimizer rejected', () => {
    const ins = bracketCliffRule({ plan, proj })!;
    expect(ins.body).not.toContain('Social Security');
    expect(ins.body).not.toMatch(/Pre-\d+ Roth conversions can spread/);
    expect(ins.body).toContain('converts nothing from 61 to 67');
  });

  it('rationale shows the pause, the ACA cost and the resume age, and no Social Security window', () => {
    const result = { goal: 'max-end-balance', policy: plan.customPolicy, projection: proj } as unknown as OptimizeResult;
    const r = explainPolicy(plan, result);
    const all = [r.headline, ...r.sections.flatMap((s) => s.items)].join('\n');
    expect(r.headline).toMatch(/converted at 60 and from 68 to 7\d/);
    expect(all).toMatch(/raises ACA premiums by about \$[\d,]+/);
    expect(all).toContain('No conversions from 61 to 67');
    expect(all).toContain('Conversions resume at 68');
    expect(all).not.toContain('Social Security');
  });
});
