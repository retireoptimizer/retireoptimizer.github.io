import type { Plan } from '../../schemas/plan';
import type { ConversionParams } from '../../schemas/plan';
import { buildSettingsImpact } from './settingsImpact';
import type { BlendPolicy, BlendWindow } from '../blendPolicy';
import type { OptimizeResult } from '../optimizer';
import type { UserGoal } from '../recommender';
import { runProjection, depletionAge as calcDepletionAge } from '../projection';
import { compareWithWithoutConversion, hasComparableConversionBaseline } from '../comparison';
import { REC_GOALS } from '../recommender';
import { ceilingOptions } from '../law/ceiling';
import { hsaTaxableBalance } from '../taxAdjusted';
import { resolveStrategy } from '../strategy/resultSettings';
import { householdPlanThroughAgeA } from '../streamWindow';
import { fmtUSD } from '../../lib/format';

export type CfKind = 'conversion' | 'ordering' | 'taxSourcing' | 'assumption';
export type CfAdaptation = 're-adapted' | 'policy-held' | 'rescored';

export interface Counterfactual {
  id: string;
  label: string;
  kind: CfKind;
  adaptation: CfAdaptation;
  applicable: boolean;
  note?: string;
  score: number;
  delta: number;
  endTotalReal: number;
  lifetimeFedTaxReal: number;
  lifetimeConversionReal: number;
  depletionAge: number | null;
  ranOut: boolean;
  /** "runs out at 87 (13 yrs early)" when the row depletes; shown in place of delta. */
  runsOut?: string;
  reoptimizable?: boolean;
  planPatch?: Partial<Plan>;
}

export interface OrdRateSensitivity {
  activeRate: number;
  breakevenRate: number | null;
  robustAcrossBand: boolean;
  atMinus5pp: number;
  atActive: number;
  atPlus5pp: number;
}

export interface SettingImpact {
  id: string;
  label: string;
  value: string;
  effect: string;
  cfIds: string[];
  bestAlternative?: string;
  inert?: boolean;
  inertReason?: string;
}

export interface DecisionTrace {
  goal: UserGoal;
  scoreLabel: string;
  chosenScore: number;
  counterfactuals: Counterfactual[];
  runnerUpId: string | null;
  /** What every row is run at, for goals that solve for an age or a spend level; null for max-end. */
  context: string | null;
  ordRate: OrdRateSensitivity | null;
  settings: SettingImpact[];
  degraded: string[];
}

const PRESET_LABELS: Record<string, string> = {
  taxfirst:     'Taxable → Traditional → Roth',
  rothfirst:    'Roth → Traditional → Taxable',
  tradfirst:    'Traditional → Taxable → Roth',
  proportional: 'Proportional (all buckets)',
  bracketfill:  'Bracket-fill withdrawal',
};

/** A depleting row scores 0, so its delta is just −chosenScore: identical for every such row, and
 *  ~$0 under the solving goals, whose chosen plan sits at the edge of feasibility by construction.
 *  Depletion timing is what separates them. Couples get a calendar year: depletionAge is in Person
 *  A's frame and can pass A's own plan-through age while the survivor is still in the plan. */
function depletionLabel(cf: Counterfactual, plan: Plan): string | undefined {
  if (!cf.applicable || !cf.ranOut || cf.depletionAge == null) return undefined;
  const early = householdPlanThroughAgeA(plan) - cf.depletionAge;
  const when = plan.personB
    ? `in ${Number(plan.personA.dob.slice(0, 4)) + cf.depletionAge}`
    : `at ${cf.depletionAge}`;
  return `runs out ${when}${early > 0 ? ` (${early} yr${early === 1 ? '' : 's'} early)` : ''}`;
}

const totalSpend = (plan: Plan) => plan.expenseStreams.reduce((s, e) => s + e.annualAmount, 0);

/** The solved answer for goals that search an age or a spend level, read off the plan the trace is
 *  built on (the pending or applied plan already carries it), so a restored result works too. */
export function solvedOutcome(plan: Plan, goal: UserGoal): string | null {
  if (goal === 'min-retirement-age') return `Earliest retirement: ${plan.personA.name || 'you'} at ${plan.personA.retirementAge}.`;
  if (goal === 'max-sustainable-spending') return `Max sustainable spending: ${fmtUSD(totalSpend(plan))}/yr (today's $).`;
  return null;
}

function ledgerContext(plan: Plan, goal: UserGoal): string | null {
  const rest = 'the rest are ranked by tax-adjusted end balance.';
  if (goal === 'min-retirement-age') {
    const who = plan.personA.name || 'you';
    return `Every alternative is run with ${who} retiring at ${plan.personA.retirementAge}. One that runs out of money could not support retiring that early; ${rest}`;
  }
  if (goal === 'max-sustainable-spending') {
    return `Every alternative is run at the solved spending of ${fmtUSD(totalSpend(plan))}/yr. One that runs out of money could not sustain it; ${rest}`;
  }
  return null;
}

/** Funded rows first by delta desc; depleting rows after, latest depletion first. */
function compareCf(a: Counterfactual, b: Counterfactual): number {
  if (a.ranOut !== b.ranOut) return a.ranOut ? 1 : -1;
  if (a.ranOut) {
    const da = a.depletionAge ?? -Infinity, db = b.depletionAge ?? -Infinity;
    if (da !== db) return db - da;
  }
  return b.delta - a.delta;
}

const PRESETS = ['taxfirst', 'rothfirst', 'tradfirst', 'proportional', 'bracketfill'] as const;

/** Bracket tops for the three ceiling counterfactuals, on the plan's filing status as the UI's
 *  ceiling pickers choose it, so a single filer's "12% top" is the Single top, not the MFJ one (F10).
 *  Stored as canonical tops (bracket IDs) that the engine resolves in the session's law (2027
 *  law-year plan, D4). */
function bracketTops(plan: Plan): { ceil12: number; ceil22: number; ceil24: number } {
  const [, c12, c22, c24] = ceilingOptions(plan.personB ? 'MFJ' : 'Single').map((o) => o.value);
  return { ceil12: c12, ceil22: c22, ceil24: c24 };
}

/** Copy a policy's windows with convAmt absent so bracket-fill mode regains control.
 *  Never write convAmt: 0 here — it pins conversions to zero and makes all three
 *  ceiling counterfactuals identical (projection.ts:483 checks policyConv != null). */
function stripConv(policy: BlendPolicy): BlendPolicy {
  return {
    ...policy,
    windows: policy.windows.map(({ convAmt: _omit, ...rest }): BlendWindow => {
      void _omit;
      return rest;
    }),
  };
}

/** Pin the winning conversion schedule as a manual schedule so ordering counterfactuals
 *  isolate withdrawal ordering only. Uses perYearPolicy (not compact policy) for exact
 *  per-age values. Guards on retirementAge: the manual branch in conversion.ts fires
 *  before the !retired check (line 24), so accumulation-year ages must be excluded. */
function pinManual(perYearPolicy: BlendPolicy, plan: Plan): ConversionParams {
  const schedule: Record<string, number> = {};
  const retireAge = plan.personA.retirementAge;
  for (const w of perYearPolicy.windows) {
    for (let age = w.fromAge; age <= w.toAge; age++) {
      if (age >= retireAge) {
        schedule[String(age)] = w.convAmt ?? 0;
      }
    }
  }
  return {
    ...plan.conversion,
    mode: 'manual' as const,
    optimize: false,
    manualSchedule: schedule,
  };
}

type CfMetrics = Pick<
  Counterfactual,
  'score' | 'delta' | 'endTotalReal' | 'lifetimeFedTaxReal' | 'lifetimeConversionReal' | 'depletionAge' | 'ranOut'
>;

function runCf(cfPlan: Plan, chosenScore: number): CfMetrics {
  const proj = runProjection(cfPlan);
  const score = REC_GOALS['max-end'].score(proj);
  return {
    score,
    delta: score - chosenScore,
    endTotalReal: proj.endTotalReal,
    lifetimeFedTaxReal: proj.lifetimeFedTaxReal,
    lifetimeConversionReal: proj.lifetimeConversionReal,
    depletionAge: calcDepletionAge(proj),
    ranOut: proj.ranOut,
  };
}

/** Compute analytic rate sensitivity — free because the objective is affine in taxAdjOrdRate.
 *  Requires the no-conv projection (from compareWithWithoutConversion) and the chosen projection.
 *  Returns null when the two plans' real trad balances are too similar to be meaningful (<$1 apart),
 *  or when the no-conv baseline is unavailable. */
function buildOrdRateSensitivity(
  chosenProj: ReturnType<typeof runProjection>,
  noConvProj: ReturnType<typeof runProjection>,
  activeRate: number,
  chosenScore: number,
  convOffScore: number,
): OrdRateSensitivity | null {
  const lastC = chosenProj.rows[chosenProj.rows.length - 1];
  const lastB = noConvProj.rows[noConvProj.rows.length - 1];
  if (!lastC || !lastB) return null;

  // Real end-traditional balances: score(o) = K − T·o, so T = endTrad / inflF
  // The HSA above its receipts and ladder bonds held in IRAs are haircut at the same rate, so they count toward T too.
  const exposure = (r: typeof lastC) => (r.endTraditional + hsaTaxableBalance(r.endHSA, r.hsaReceiptsBal) + r.endTipsTrad) / r.inflationFactor;
  const tC = exposure(lastC);
  const tB = exposure(lastB);
  const deltaTrad = tC - tB;  // typically negative (chosen has less trad, having converted some)

  // convAdvantage(o) = atActive + deltaTrad · (activeRate − o)
  const atActive = chosenScore - convOffScore;
  const atMinus = atActive + deltaTrad * 0.05;   // at activeRate − 0.05
  const atPlus  = atActive - deltaTrad * 0.05;   // at activeRate + 0.05

  let breakevenRate: number | null = null;
  if (Math.abs(deltaTrad) >= 1) {
    const raw = activeRate + atActive / deltaTrad;
    breakevenRate = Math.max(0, Math.min(0.6, raw));
  }

  return {
    activeRate,
    breakevenRate,
    robustAcrossBand: atMinus > 0 && atActive > 0 && atPlus > 0,
    atMinus5pp: atMinus,
    atActive,
    atPlus5pp: atPlus,
  };
}

/** Build the decision trace for the optimizer rationale modal.
 *  Pass `effectivePlan` (the What-If-aware plan), not the raw stored plan, so
 *  the trace and the Dashboard's Roth Conversion Benefit badge measure the same plan. */
export function buildDecisionTrace(livePlan: Plan, result: OptimizeResult): DecisionTrace {
  const plan = resolveStrategy(livePlan);
  const chosenScore = REC_GOALS['max-end'].score(result.projection);
  const goal = result.goal;
  const degraded: string[] = [];

  if (goal !== 'max-end-balance') {
    const legacyNote = (result.legacyTargetTaxAdjReal ?? 0) > 0
      ? ` The max-spending search was additionally constrained to leave at least $${Math.round(result.legacyTargetTaxAdjReal!).toLocaleString()} after tax.`
      : '';
    degraded.push(
      "Ledger scores all rows on tax-adjusted end balance (today's $) — the optimizer's inner objective. " +
      'This plan was optimized for a different goal, so deltas are a proxy metric, not the goal\'s own currency.' +
      legacyNote
    );
  }

  const counterfactuals: Counterfactual[] = [];

  // ── conv-off: delegate to compareWithWithoutConversion for badge consistency ──
  // Never re-derive the baseline here — a fourth independent construction guarantees drift.
  // Capture cmp at top level so the no-conv projection feeds rate sensitivity too.
  let cmp: ReturnType<typeof compareWithWithoutConversion> | null = null;
  if (hasComparableConversionBaseline(plan)) {
    cmp = compareWithWithoutConversion(plan);
    const score = REC_GOALS['max-end'].score(cmp.noConv);
    counterfactuals.push({
      id: 'conv-off',
      label: 'No Roth conversions',
      kind: 'conversion',
      adaptation: plan.customPolicy?.source === 'optimizer' ? 're-adapted' : 'policy-held',
      applicable: true,
      score,
      delta: score - chosenScore,
      endTotalReal: cmp.noConv.endTotalReal,
      lifetimeFedTaxReal: cmp.noConv.lifetimeFedTaxReal,
      lifetimeConversionReal: 0,
      depletionAge: calcDepletionAge(cmp.noConv),
      ranOut: cmp.noConv.ranOut,
    });
  } else {
    counterfactuals.push({
      id: 'conv-off',
      label: 'No Roth conversions',
      kind: 'conversion',
      adaptation: 'policy-held',
      applicable: false,
      note: 'Optimizer-authored ordering without a stored no-conversion baseline — holding the ordering fixed would measure a different plan, not just conversions off.',
      score: 0, delta: 0,
      endTotalReal: 0, lifetimeFedTaxReal: 0, lifetimeConversionReal: 0,
      depletionAge: null, ranOut: false,
    });
  }

  // ── 5 preset ordering counterfactuals (conversions pinned to winning schedule) ──
  // Pinning keeps conversion amounts identical across all preset rows so deltas
  // isolate ordering only, not the interaction between ordering and conversion sizing.
  const convPin = pinManual(result.perYearPolicy, plan);
  for (const preset of PRESETS) {
    const cfPlan: Plan = {
      ...plan,
      withdrawalStrategy: preset,
      customPolicy: undefined,
      conversion: convPin,
    };
    counterfactuals.push({
      id: `preset-${preset}`,
      label: PRESET_LABELS[preset],
      kind: 'ordering',
      adaptation: 'policy-held',
      applicable: true,
      ...runCf(cfPlan, chosenScore),
    });
  }

  // ── Bracket-ceiling counterfactuals (conversions re-released to bracket-fill mode) ──
  // Use the compacted policy (result.policy) stripped of convAmt values so the optimizer's
  // withdrawal splits are preserved while bracket-fill controls conversion sizing.
  // These are Class B (settings) — positive deltas are expected and permanent; they get a
  // re-optimize button (Phase 1b, Step 7). planPatch carries what that button applies.
  const strippedPolicy = stripConv(result.policy);
  const { ceil12, ceil22, ceil24 } = bracketTops(plan);
  const CEIL_ROWS: Array<{ id: string; label: string; ceiling: number }> = [
    { id: 'conv-ceil-12', label: 'Fill to 12% bracket top', ceiling: ceil12 },
    { id: 'conv-ceil-22', label: 'Fill to 22% bracket top', ceiling: ceil22 },
    { id: 'conv-ceil-24', label: 'Fill to 24% bracket top', ceiling: ceil24 },
  ];
  for (const { id, label, ceiling } of CEIL_ROWS) {
    const ceilConversion: ConversionParams = {
      ...plan.conversion,
      mode: 'bracket-fill',
      optimize: false,
      bracketCeiling: ceiling,
    };
    const cfPlan: Plan = {
      ...plan,
      customPolicy: strippedPolicy,
      conversion: ceilConversion,
    };
    counterfactuals.push({
      id,
      label,
      kind: 'conversion',
      adaptation: 'policy-held',
      applicable: true,
      reoptimizable: true,
      planPatch: { conversion: ceilConversion },
      ...runCf(cfPlan, chosenScore),
    });
  }

  // ── paytax-flip: Class B — positive delta means brokerage-sourced tax funding helps ──
  const flippedPayTax = !plan.payTaxFromBrokerage;
  counterfactuals.push({
    id: 'paytax-flip',
    label: flippedPayTax ? 'Switch: pay withdrawal tax from brokerage' : 'Switch: bundle withdrawal tax with spending',
    kind: 'taxSourcing',
    adaptation: 'policy-held',
    applicable: true,
    reoptimizable: true,
    planPatch: { payTaxFromBrokerage: flippedPayTax },
    ...runCf({ ...plan, payTaxFromBrokerage: flippedPayTax }, chosenScore),
  });

  // ── Analytic rate sensitivity (free — objective is affine in taxAdjOrdRate) ──
  const convOffCf = counterfactuals.find((c) => c.id === 'conv-off');
  const activeRate = plan.assumptions.taxAdjOrdRate ?? 0.22;
  const ordRate: OrdRateSensitivity | null =
    cmp && convOffCf?.applicable
      ? buildOrdRateSensitivity(result.projection, cmp.noConv, activeRate, chosenScore, convOffCf.score)
      : null;

  // Applicable rows sorted by compareCf (runner-up = closest to beating chosen);
  // inapplicable rows appended last so they render greyed but never omitted.
  for (const cf of counterfactuals) cf.runsOut = depletionLabel(cf, plan);
  const applicable = counterfactuals.filter((c) => c.applicable).sort(compareCf);
  const inapplicable = counterfactuals.filter((c) => !c.applicable);
  const runnerUpId = applicable[0]?.id ?? null;

  return {
    goal,
    scoreLabel: "Tax-adjusted end balance (today's $)",
    chosenScore,
    counterfactuals: [...applicable, ...inapplicable],
    runnerUpId,
    context: ledgerContext(plan, goal),
    ordRate,
    settings: buildSettingsImpact(plan, result, [...applicable, ...inapplicable]),
    degraded,
  };
}
