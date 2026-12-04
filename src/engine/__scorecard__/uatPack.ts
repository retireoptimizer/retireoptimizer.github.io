import type { Plan } from '../../schemas/plan';
import type { SavedPlan } from '../../schemas/savedPlan';
import type { UserGoal } from '../recommender';
import { fromFlat } from '../strategy/savedPlan';
import { exportPlanToJSON } from '../../storage/exportImport';
import { PINNED_NOW } from '../__regression__/snapshotUtil';
import { fullScenarios, goalsFor, type Scenario } from './scenarios';

/** UAT scenario pack (redesign-plan §9.2, P6.3): one importable export per persona, built from the
 *  scorecard corpus. Each persona names a corpus scenario; `edit` is a minimal, documented change
 *  where no scenario fits as is. Files are written by uatPack.test.ts
 *  (`UPDATE_UAT=1 pnpm vitest run src/engine/__scorecard__/uatPack.test.ts`) with the date pinned, so
 *  ages are those of the 2026 calendar, like the corpus. */

export const UAT_DIR = 'docs/optimizer-confidence/uat';

export interface Persona {
  id: string;
  persona: string;
  scenario: string;
  /** Minimal change to the scenario's plan, with `editNote` saying what and why. */
  edit?: (p: Plan) => Plan;
  editNote?: string;
  /** Goals beyond goalsFor(plan) that the checklist asks for (e.g. Earliest Retire when retired). */
  extraGoals?: UserGoal[];
  check: string;
}

const lowBasis = (frac: number) => (p: Plan): Plan => {
  const a = p.portfolio.personA;
  return { ...p, portfolio: { ...p.portfolio, personA: { ...a, taxableBasis: Math.round(a.taxable * frac) } } };
};

export const PERSONAS: Persona[] = [
  { id: 'U1', persona: 'Your plan (zero-return single)', scenario: 'Z65',
    check: 'Earliest Retire ≥ $598K at the solved age; year at 58 fills the 12% room with a conversion, no pre-tax draw' },
  { id: 'U2', persona: 'Early retiree, ACA gap', scenario: 'M-couple-balanced-r60-ss70-mid-NONE-aca-L0-owned',
    check: 'Pre-65 MAGI kept under 400% FPL where it pays; no conversion that loses the subsidy' },
  { id: 'U3', persona: 'Large pre-tax, RMD at 75', scenario: 'F-owned',
    check: 'Conversions fill 22/24% before RMDs; RMD-age brackets lower than today' },
  { id: 'U4', persona: 'SS torpedo zone', scenario: 'B-owned',
    check: 'No year parked in the 40%+ measured band when a cheaper year exists' },
  { id: 'U5', persona: 'Couple, death mid-plan', scenario: 'H-owned',
    check: 'Conversions front-loaded before the single-filer years' },
  { id: 'U6', persona: 'IRMAA edge', scenario: 'Q-owned',
    check: 'Years land below a tier top, not $1 above' },
  { id: 'U7', persona: 'Taxable-heavy, low basis', scenario: 'D-owned', edit: lowBasis(0.2),
    editNote: 'taxable basis $400K → $160K (20% of $800K): D-owned is the taxable-heavy single FIRE plan, but its 50% basis is not low',
    check: '0% LTCG room used; gains harvested at the 0% top' },
  { id: 'U8', persona: 'Tight plan', scenario: 'P-owned',
    check: 'Max Spending higher than v1; leftover ≈ 0; never runs out' },
  { id: 'U9', persona: 'Legacy target', scenario: 'M-wideGap-tradHeavy-r60-ss70-high-NY-none-L25pct-owned',
    check: 'Spend maximized with after-tax legacy met exactly (within tolerance)' },
  { id: 'U10', persona: 'Mode-owned conversions (bracket-fill / manual)', scenario: 'C',
    check: 'Your conversion setting untouched; only withdrawals change' },
  { id: 'U11a', persona: 'HSA plan', scenario: 'R',
    check: 'Feature behaviour unchanged; optimizer result not worse' },
  { id: 'U11b', persona: 'TIPS plan', scenario: 'S',
    check: 'Feature behaviour unchanged; optimizer result not worse' },
  { id: 'U11c', persona: 'QCD plan', scenario: 'T',
    check: 'Feature behaviour unchanged; optimizer result not worse' },
  { id: 'U12', persona: 'Already-optimized plan', scenario: 'X-fireopt-optimized',
    check: 'Re-optimize twice → identical; nudge spending ±0.5% → schedule shape unchanged' },
  { id: 'U13', persona: 'MC-aware (fixed seed)', scenario: 'A-owned',
    check: 'Success rate and tail outcome not worse than v1' },
  { id: 'U14', persona: 'Already retired, single', scenario: 'M-single-rothHeavy-rretired-ss67-flat-NONE-none-L25pct-owned',
    extraGoals: ['min-retirement-age'],
    check: 'All goals work; Earliest Retire reports the current-age floor correctly' },
];

export const uatFile = (p: Persona): string => `${p.id}.json`;

/** The persona's flat plan: the corpus scenario, plus its edit. Pin the date first. */
export function personaPlan(p: Persona, scenarios: Scenario[] = fullScenarios()): Plan {
  const s = scenarios.find((x) => x.id === p.scenario);
  if (!s) throw new Error(`${p.id}: unknown scenario ${p.scenario}`);
  return p.edit ? p.edit(s.plan()) : s.plan();
}

export const personaGoals = (p: Persona, plan: Plan): UserGoal[] =>
  [...goalsFor(plan), ...(p.extraGoals ?? []).filter((g) => !goalsFor(plan).includes(g))];

/** The plan as the app saves it: "Optimize for me" active, the first goal selected. */
export function personaSaved(p: Persona, plan: Plan): SavedPlan {
  const saved = fromFlat(plan, false);
  saved.strategy.active = 'optimizer';
  saved.strategy.optimizer.goal = personaGoals(p, plan)[0];
  return saved;
}

/** The export file's text, as header Export writes it (exportedAt pinned for stable files). */
export function personaJSON(p: Persona, plan: Plan): string {
  const payload = JSON.parse(exportPlanToJSON(personaSaved(p, plan)));
  return JSON.stringify({ ...payload, exportedAt: PINNED_NOW }, null, 2) + '\n';
}
