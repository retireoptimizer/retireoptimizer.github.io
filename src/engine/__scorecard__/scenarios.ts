import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { defaultPlan, type Plan } from '../../schemas/plan';
import type { UserGoal } from '../recommender';
import { importPlanFromJSON } from '../../storage/exportImport';
import { optimizerView } from '../strategy/savedPlan';
import { calendarYearAge } from '../../lib/ageUtils';
import { zeroReturnSingle } from '../__golden/zeroReturnSingle';
import * as G from '../__golden/plans';
import { buildMatrixPlan, matrixId, type MatrixRow } from './scenarioMatrix';
import { nothingToScale } from '../fixedExpenses';

/** Scenario corpus for the optimizer scorecard (redesign-plan §4.2).
 *
 *  A scenario is a plan plus the goals it is scored on. Runs are (scenario, goal) pairs:
 *   - core: a small, diverse list for the inner development loop (< 3 min)
 *   - full: every scenario × its goals (the gate set)
 *   - user: exports dropped into __scorecard__/user/*.json (git-ignored), all goals
 *
 *  Every golden plan appears twice: as written (conversions owned by `conversion.mode`, which is
 *  how all golden plans are set) and as an `owned` variant where the optimizer searches conversions,
 *  the app's default. Pin the date before building plans: ages derive from the calendar year. */

export interface Scenario {
  id: string;
  plan: () => Plan;
  goals: UserGoal[];
  tags: string[];
}

export interface Run { scenario: Scenario; goal: UserGoal; }

export type ScenarioSet = 'core' | 'full' | 'user';

const ALL_GOALS: UserGoal[] = ['max-end-balance', 'max-sustainable-spending', 'min-retirement-age'];

/** Goals that make sense for a plan: Earliest Retire only when person A has not retired yet;
 *  Max Spending only when the plan has spending to scale (not every row locked, P7.0a). */
export function goalsFor(plan: Plan): UserGoal[] {
  return ALL_GOALS.filter((g) => {
    if (g === 'min-retirement-age') return calendarYearAge(plan.personA.dob) < plan.personA.retirementAge;
    if (g === 'max-sustainable-spending') return plan.expenseStreams.some((e) => e.annualAmount > 0) && !nothingToScale(plan.expenseStreams);
    return true;
  });
}

/** The golden plan with the optimizer searching conversions (the app default). The leftover
 *  mode/window are reset the way optimizerInput does, so no mode conversion can fire. */
const owned = (mk: () => Plan) => (): Plan => ({ ...mk(), conversion: { ...defaultPlan().conversion, optimize: true } });

const GOLDEN: Array<[string, () => Plan, string[]]> = [
  ['A', G.planA_simple, ['couple']],
  ['B', G.planB_largeTradSingle, ['single', 'tradHeavy']],
  ['C', G.planC_bracketFillConv, ['couple']],
  ['D', G.planD_singleFIRE, ['single', 'early', 'taxableHeavy']],
  ['E', G.planE_allRothCouple, ['couple', 'rothHeavy']],
  ['F', G.planF_allTradCouple, ['couple', 'tradHeavy']],
  ['G', G.planG_californiaCouple, ['couple', 'CA']],
  ['H', G.planH_survivorMidPlan, ['coupleDeath']],
  ['I', G.planI_multiStreamIncome, ['couple', 'pension']],
  ['J', G.planJ_personBZeroBalance, ['couple']],
  ['K', G.planK_wideAgeGap, ['wideGap']],
  ['L', G.planL_survivorARMD, ['coupleDeath']],
  ['M', G.planM_survivorBRMD, ['coupleDeath']],
  ['N', G.planN_shortLivedA, ['coupleDeath']],
  ['O', G.planO_largePension, ['couple', 'pension']],
  ['P', G.planP_tightPlan, ['tight']],
  ['Q', G.planQ_qcdGiver, ['couple', 'qcd', 'NY']],
  ['R', G.planR_hsaEarlyRetiree, ['couple', 'hsa', 'aca', 'early']],
  ['S', G.planS_tipsLadder, ['couple', 'tips', 'aca']],
  ['T', G.planT_qcdEdges, ['couple', 'qcd', 'CA']],
];

function exportPlan(file: string): () => Plan {
  return () => {
    const imp = importPlanFromJSON(readFileSync(file, 'utf8'));
    if (!imp.ok || !imp.plan) throw new Error(`${file}: ${imp.error}`);
    return optimizerView(imp.plan);
  };
}

/** Committed matrix rows (see scenarioMatrix.ts). Read from disk: the scorecard runs in Node only. */
export const MATRIX_FILE = 'src/engine/__scorecard__/scenarioMatrix.json';
export const readMatrixRows = (): MatrixRow[] => JSON.parse(readFileSync(MATRIX_FILE, 'utf8'));

const EXPORT_DIR = 'src/engine/__fixtures__/exports';
const EXPORTS = ['fireopt-2026-05-29.json', 'fireopt-optimized.json', 'retirement-optimizer-2026-07-31.json'];

function withGoals(id: string, plan: () => Plan, tags: string[]): Scenario {
  // Goals are resolved lazily so module load doesn't build plans before the date is pinned.
  const s: Scenario = { id, plan, tags, get goals() { return goalsFor(plan()); } } as Scenario;
  return s;
}

export function fullScenarios(): Scenario[] {
  const out: Scenario[] = [];
  for (const [id, mk, tags] of GOLDEN) {
    out.push(withGoals(`${id}`, mk, ['golden', 'modeOwned', ...tags]));
    out.push(withGoals(`${id}-owned`, owned(mk), ['golden', 'owned', ...tags]));
  }
  out.push(withGoals('Z58', () => zeroReturnSingle(58), ['export', 'owned', 'single', 'flat']));
  out.push(withGoals('Z65', () => zeroReturnSingle(65), ['export', 'owned', 'single', 'flat']));
  for (const f of EXPORTS) out.push(withGoals(`X-${f.replace(/\.json$/, '')}`, exportPlan(path.join(EXPORT_DIR, f)), ['export']));
  for (const row of readMatrixRows()) {
    out.push(withGoals(matrixId(row), () => buildMatrixPlan(row), ['matrix', ...Object.values(row)]));
  }
  return out;
}

/** The core development set: (scenario id, goal) pairs chosen for spread and low cost. */
export const CORE_RUNS: Array<[string, UserGoal]> = [
  ['F-owned', 'max-end-balance'],
  ['G', 'max-end-balance'],
  ['D-owned', 'max-end-balance'],
  ['R', 'max-end-balance'],
  ['S', 'max-end-balance'],
  ['K-owned', 'max-end-balance'],
  ['Z58', 'max-end-balance'],
  ['P', 'max-sustainable-spending'],
  ['D', 'max-sustainable-spending'],
  ['O-owned', 'max-sustainable-spending'],
  ['Z65', 'min-retirement-age'],
  ['B-owned', 'min-retirement-age'],
];

/** CORE_RUNS split across the opt-tier ratchet files (`coreRatchet.<part>.test.ts`, P5.3), balanced
 *  at ~2 min each on v2 in process. Every core run appears in exactly one part (scenarios.test.ts). */
export const CORE_RATCHET_PARTS: Record<string, string[]> = {
  me1: ['D-owned', 'K-owned'],
  me2: ['G', 'F-owned'],
  // R alone: "None" runs the owned search too (maxEnd.ts), ~2.8 min in process.
  me3: ['R'],
  mix: ['S', 'Z58', 'P', 'D', 'O-owned', 'Z65', 'B-owned'],
};

const USER_DIR = 'src/engine/__scorecard__/user';

export function userScenarios(): Scenario[] {
  if (!existsSync(USER_DIR)) return [];
  return readdirSync(USER_DIR).filter((f) => f.endsWith('.json')).sort()
    .map((f) => withGoals(`U-${f.replace(/\.json$/, '')}`, exportPlan(path.join(USER_DIR, f)), ['user']));
}

export function runsFor(set: ScenarioSet): Run[] {
  if (set === 'user') return userScenarios().flatMap((s) => s.goals.map((goal) => ({ scenario: s, goal })));
  const all = fullScenarios();
  if (set === 'full') return all.flatMap((s) => s.goals.map((goal) => ({ scenario: s, goal })));
  const byId = new Map(all.map((s) => [s.id, s]));
  return CORE_RUNS.map(([id, goal]) => {
    const scenario = byId.get(id);
    if (!scenario) throw new Error(`core run references unknown scenario ${id}`);
    return { scenario, goal };
  });
}

export const runId = (r: Run): string => `${r.scenario.id} · ${r.goal}`;
