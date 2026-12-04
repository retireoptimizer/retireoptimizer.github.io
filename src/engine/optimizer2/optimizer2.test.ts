import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import type { Plan } from '../../schemas/plan';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import { optimizerInput } from '../strategy/optimizerInput';
import { runProjection } from '../projection';
import { loadHighs, setHighsLoader } from './propose/lp/solve';
import { nodeHighsLoader } from './propose/lp/highsNode';
import { seeds } from './propose/seeds';
import { lockHolds, solve, SOLVE_DEFAULTS, type SolveOptions } from './core/solve';

/** v2 inner solve (P3.2): LP proposal + crude+ seeds → moves. Opt tier (HiGHS solves); cheap plans
 *  and small move budgets. */

pinDate();
afterAll(unpinDate);
let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

const plan = (id: string): Plan => optimizerInput(fullScenarios().find((s) => s.id === id)!.plan());
const SMALL: SolveOptions = { seedBudget: 500, gridBudget: 500, lpBudget: 500 };

// Each LP solve may run to HiGHS's 5 s limit, past vitest's default 5 s test timeout under load.
describe('core/solve', { timeout: 120_000 }, () => {
  it('never scores below a seed or its own candidates, uses the LP, and is deterministic', () => {
    const p = plan('Z58');
    const r = solve(p, { ...SMALL, highs });
    expect(r.lp.ran).toBe(true);
    expect(r.candidates.map((c) => c.source)).toContain('lp');
    for (const s of seeds(p)) expect(r.best.score).toBeGreaterThanOrEqual(runProjection(p, { policy: { windows: s.windows, source: 'optimizer' } }).endTaxAdjustedReal - 1e-6);
    for (const c of r.candidates) if (!c.ranOut) expect(r.best.score).toBeGreaterThanOrEqual(c.score - 1);
    expect(r.best.score).toBe(runProjection(p, { policy: { windows: r.best.windows, source: 'optimizer' } }).endTaxAdjustedReal);
    const again = solve(p, { ...SMALL, highs });
    expect(again.best.windows).toEqual(r.best.windows);
    expect(again.candidates).toEqual(r.candidates);
  });

  it('starts the LP from the best improved seed', () => {
    const p = plan('Z58');
    const r = solve(p, { ...SMALL, highs, passes: { maxPasses: 1 } });
    const improved = r.candidates.filter((c) => c.source.startsWith('improved:') && c.source !== 'improved:lp');
    const crudePlus = seeds(p).filter((s) => !s.id.startsWith('split:')).length;
    expect(improved).toHaveLength(crudePlus + SOLVE_DEFAULTS.gridSeeds);
    const lp = r.candidates.find((c) => c.source === 'lp');
    // One pass that is adopted beats its pass-0 reference: the best improved seed.
    if (lp) expect(lp.score).toBeGreaterThan(Math.max(...improved.map((c) => c.score)));
  });

  it('mode-owned conversions: no convAmt in the shipped policy', () => {
    const p = plan('M-couple-tight-r65-ss67-mid-IL-none-L0-modeOwned');
    expect(p.conversion.optimize).toBe(false);
    const r = solve(p, { ...SMALL, highs });
    expect(r.lp.ran).toBe(true);
    expect(r.best.windows.every((w) => w.convAmt === undefined)).toBe(true);
  });

  it('pre-tax lock: the LP runs under it, every candidate holds it, no pre-lock pre-tax draw', () => {
    const p = plan('Z58');
    const r = solve(p, { ...SMALL, highs, lockAge: 59 });
    expect(r.lp.ran).toBe(true);
    for (const c of r.candidates.filter((x) => x.source === 'lp' || x.source === 'improved:lp')) expect(c.valid).toBe(true);
    expect(r.best.valid).toBe(true);
    expect(lockHolds(r.best.proj, 59)).toBe(true);
    expect(r.best.windows.filter((w) => w.fromAge < 59).every((w) => w.pctTraditional === 0)).toBe(true);
  });

  it('reports progress from 0 to 1, never backwards', () => {
    const ticks: number[] = [];
    solve(plan('Z58'), { ...SMALL, highs, onProgress: (f) => ticks.push(f) });
    expect(ticks[0]).toBe(0);
    expect(ticks[ticks.length - 1]).toBe(1);
    expect(ticks.every((f, i) => i === 0 || f >= ticks[i - 1])).toBe(true);
    expect(ticks.length).toBeGreaterThan(10);
  });
});
