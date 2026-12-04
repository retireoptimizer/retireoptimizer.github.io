import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { PlanSchema } from '../../schemas/plan';
import { runProjection } from '../projection';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { MATRIX_DIMENSIONS, pairwiseRows, type MatrixDim } from './scenarioMatrix';
import { CORE_RATCHET_PARTS, CORE_RUNS, MATRIX_FILE, fullScenarios, readMatrixRows, runsFor } from './scenarios';

/** Scorecard corpus checks (fast tier: projections only, no optimizer).
 *  Regenerate the matrix after changing MATRIX_DIMENSIONS or the generator:
 *  `UPDATE_MATRIX=1 pnpm vitest run src/engine/__scorecard__/scenarios.test.ts`. */

beforeAll(pinDate);
afterAll(unpinDate);

describe('scenario matrix', () => {
  const generated = pairwiseRows();

  it('committed rows match the generator', () => {
    if (process.env.UPDATE_MATRIX === '1') fs.writeFileSync(MATRIX_FILE, JSON.stringify(generated, null, 1) + '\n');
    expect(readMatrixRows()).toEqual(generated);
  });

  it('covers every pair of levels', () => {
    const dims = Object.keys(MATRIX_DIMENSIONS) as MatrixDim[];
    const missing: string[] = [];
    for (let a = 0; a < dims.length; a++) for (let b = a + 1; b < dims.length; b++)
      for (const la of MATRIX_DIMENSIONS[dims[a]]) for (const lb of MATRIX_DIMENSIONS[dims[b]])
        if (!generated.some((r) => r[dims[a]] === la && r[dims[b]] === lb)) missing.push(`${dims[a]}=${la} × ${dims[b]}=${lb}`);
    expect(missing).toEqual([]);
    expect(generated.length).toBeLessThanOrEqual(50);
  });
});

describe('scenario corpus', () => {
  const scenarios = fullScenarios();

  it('ids are unique', () => {
    expect(new Set(scenarios.map((s) => s.id)).size).toBe(scenarios.length);
  });

  it.each(scenarios.map((s) => [s.id, s] as const))('%s is schema-valid, projects, and has goals', (_id, s) => {
    const plan = s.plan();
    const parsed = PlanSchema.safeParse(plan);
    expect(parsed.success, parsed.success ? '' : JSON.stringify(parsed.error.issues.slice(0, 3))).toBe(true);
    const proj = runProjection(plan);
    expect(proj.rows.length).toBeGreaterThan(5);
    expect(proj.rows.every((r) => Number.isFinite(r.fedTax) && Number.isFinite(r.endTotal))).toBe(true);
    expect(s.goals.length).toBeGreaterThan(0);
  });

  it('core runs resolve and span all three goals', () => {
    const core = runsFor('core');
    expect(core).toHaveLength(CORE_RUNS.length);
    expect(new Set(core.map((r) => r.goal))).toEqual(new Set(['max-end-balance', 'max-sustainable-spending', 'min-retirement-age']));
    for (const r of core) expect(r.scenario.goals).toContain(r.goal);
  });

  it('ratchet parts cover every core run exactly once', () => {
    const ids = Object.values(CORE_RATCHET_PARTS).flat();
    expect([...ids].sort()).toEqual(CORE_RUNS.map(([id]) => id).sort());
  });
});
