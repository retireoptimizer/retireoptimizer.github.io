import { defaultPlan, type Plan, type ConversionParams } from '../../schemas/plan';
import type { SavedPlan, ConversionSettings, OptimizerResult, Strategy } from '../../schemas/savedPlan';
import type { OptimizeResult } from '../optimizer';
import type { UserGoal } from '../recommender';
import type { PolicyStatus } from '../policyStatus';
import { applyResultToPlan } from '../applyOptimizerResult';
import { firstRetirementAgeA } from '../streamWindow';
import { optimizerKey } from './optimizerInput';
import { liveSettings } from './resultSettings';
import { asOfYear } from '../asOf';

/**
 * Bridges the stored plan (facts + strategy slots) and the flat engine `Plan`.
 *  - enginePlan: what the user sees (the active slot, or the optimizer result's frozen settings).
 *  - optimizerView: what the optimizer reads (facts + optimizer slot only, never the manual slot).
 */

type Facts = Omit<SavedPlan, 'strategy' | 'balancesAsOfYear'>;

/** Year of results and balances saved before v41: every one was made in 2026 (2027 law-year plan,
 *  D5/D6). Pinned tests, scorecard results and fixtures carry no year and run in 2026, so they stay fresh. */
export const LEGACY_RESULT_YEAR = 2026;

const toSettings = ({ optimize: _o, ...rest }: ConversionParams): ConversionSettings => {
  void _o;
  return rest;
};

/** The household facts. `balancesAsOfYear` is display-only, so the engine plan never carries it. */
function factsOf(saved: SavedPlan): Facts {
  const { strategy: _s, balancesAsOfYear: _b, ...facts } = saved;
  void [_s, _b];
  return facts;
}

/** Facts in flat form, with the optimizer slot's legacy target back in assumptions. */
function flatFacts(saved: SavedPlan) {
  const facts = factsOf(saved);
  return {
    ...facts,
    assumptions: { ...facts.assumptions, legacyTargetTaxAdjReal: saved.strategy.optimizer.legacyTargetTaxAdjReal },
  };
}

/** The flat plan the optimizer reads. Its seed is the stored result's policy, if any. */
export function optimizerView(saved: SavedPlan): Plan {
  const { optimizer: o, result: r } = saved.strategy;
  const neutral = defaultPlan();
  return {
    ...flatFacts(saved),
    withdrawalStrategy: neutral.withdrawalStrategy,
    withdrawalBracketCeiling: neutral.withdrawalBracketCeiling,
    conversion: o.optimizerDecidesConversions ? { ...neutral.conversion, optimize: true } : { ...o.conversion, optimize: false },
    payTaxFromBrokerage: o.payTaxFromBrokerage,
    ...(o.allowEarlyWithdrawals != null ? { allowEarlyWithdrawals: o.allowEarlyWithdrawals } : {}),
    customPolicy: r ? { windows: r.policy.windows, source: 'optimizer', goal: r.goal } : undefined,
  };
}

/** The flat plan the engine simulates for the charts. */
export function enginePlan(saved: SavedPlan): Plan {
  const s = saved.strategy;
  if (s.active === 'manual') {
    const m = s.manual;
    // A custom blend owns conversions: its per-year amounts are the whole schedule. The mode is
    // hidden while a blend exists, so it must not fill blend years left blank (or pre-retirement years).
    return {
      ...flatFacts(saved),
      withdrawalStrategy: m.preset,
      withdrawalBracketCeiling: m.withdrawalBracketCeiling,
      conversion: { ...m.conversion, ...(m.customWindows ? { mode: 'off' as const } : {}), optimize: false },
      payTaxFromBrokerage: m.payTaxFromBrokerage,
      customPolicy: m.customWindows ? { windows: m.customWindows, source: 'manual' } : undefined,
    };
  }
  const view = optimizerView(saved);
  const r = s.result;
  if (!r) return { ...view, customPolicy: undefined };
  return {
    ...view,
    ...r.settings,
    customPolicy: { windows: r.policy.windows, source: 'optimizer', goal: r.goal },
    conversionBaselinePolicy: r.conversionBaseline ? { windows: r.conversionBaseline.windows, source: 'optimizer' } : undefined,
    optimizedForGoal: r.goal,
    optimizedBy: r.optimizedBy,
    mcTuning: r.mcTuning,
    solvedSpendingMultiplier: r.solvedSpendingMultiplier,
  };
}

/** Fingerprint of what the optimizer receives. The manual slot and `active` never enter it. */
export function savedOptimizerKey(saved: SavedPlan): string {
  return optimizerKey(optimizerView(saved));
}

export type ResultStatus = 'none' | 'fresh' | 'stale';

/** Whether the stored optimizer result matches the current facts, optimizer settings, and
 *  selected goal. A goal switch makes the result stale even though the facts fingerprint
 *  (inputKey) is unaffected, since the stored policy was optimized for the old goal. */
export function resultStatus(saved: SavedPlan): ResultStatus {
  const r = saved.strategy.result;
  if (!r) return 'none';
  return staleReason(saved) ? 'stale' : 'fresh';
}

/** Why the stored result is out of date, for the banner copy. Undefined when it is current (or absent).
 *  'year': made under another law year and start year (2027 law-year plan, D5), checked first because
 *  it holds whatever else changed. 'inputs': facts or optimizer settings changed, or a pre-cap
 *  bracket-fill result. 'goal': only the selected goal changed. 'inputs-goal': both. */
export type StaleReason = 'year' | 'inputs' | 'goal' | 'inputs-goal';
export function staleReason(saved: SavedPlan): StaleReason | undefined {
  const r = saved.strategy.result;
  if (!r) return undefined;
  if (resultYear(r) !== asOfYear()) return 'year';
  const inputs = r.inputKey !== savedOptimizerKey(saved) || preCapBracketFill(r);
  const goal = r.goal !== saved.strategy.optimizer.goal;
  return inputs && goal ? 'inputs-goal' : inputs ? 'inputs' : goal ? 'goal' : undefined;
}

/** Law year a stored result was made under. */
export function resultYear(r: OptimizerResult): number {
  return r.asOfYear ?? LEGACY_RESULT_YEAR;
}

/** Year whose Jan 1 the stored balances describe (D6). */
export function balancesYear(saved: SavedPlan): number {
  return saved.balancesAsOfYear ?? LEGACY_RESULT_YEAR;
}

/** The plan with its balances marked as of this session's Jan 1. The legacy year is written as absent
 *  (UI writes defaults as absent), so a 2026 edit leaves the stored plan as it was. */
export function stampBalances(saved: SavedPlan): SavedPlan {
  const { balancesAsOfYear: _b, ...rest } = saved;
  void _b;
  const y = asOfYear();
  return y === LEGACY_RESULT_YEAR ? rest : { ...rest, balancesAsOfYear: y };
}

/** A result saved before the bracket-fill cap (docs/conversion-cap/design.md D2, §8.1) whose projection
 *  the cap changes: the mode owns conversions and some window in its age range carries no `convAmt`, so
 *  the mode sizes that year. Results that pin `convAmt` on every such window project as before and stay
 *  fresh. Read from the result, not the key, so no other plan's key moves. */
function preCapBracketFill(r: OptimizerResult): boolean {
  const c = r.settings.conversion;
  if (r.capSized || c.mode !== 'bracket-fill' || (c.optimize ?? true)) return false;
  return r.policy.windows.some((w) => w.convAmt == null && w.toAge >= c.startAge && w.fromAge <= c.endAge);
}

/** Status of what the charts show: the manual slot, or the optimizer result. */
export function planStatus(saved: SavedPlan): PolicyStatus {
  const s = saved.strategy;
  if (s.active === 'manual') return s.manual.customWindows ? 'hand-edited' : 'none';
  return resultStatus(saved);
}

/** Re-optimize is offered exactly when there is no current result for the selected goal. */
export function canReOptimize(saved: SavedPlan): boolean {
  return resultStatus(saved) !== 'fresh';
}

/** Facts of a flat plan (strategy fields and the legacy target dropped). */
function factsFromFlat(flat: Plan): Facts {
  const {
    withdrawalStrategy: _a, withdrawalBracketCeiling: _b, customPolicy: _c, conversionBaselinePolicy: _d,
    optimizedForGoal: _e, optimizedBy: _f, mcTuning: _g, solvedSpendingMultiplier: _h, conversion: _i,
    payTaxFromBrokerage: _j, allowEarlyWithdrawals: _k, ...facts
  } = flat;
  void [_a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k];
  const { legacyTargetTaxAdjReal: _l, ...assumptions } = facts.assumptions;
  void _l;
  return { ...facts, assumptions };
}

/** Saves an optimizer result: facts it rewrote (Max Spending, Earliest Retire), the result with its
 *  frozen settings, and `active: 'optimizer'`. Contract: runProjection(enginePlan(next)) equals
 *  result.projection. */
export function applyResult(saved: SavedPlan, result: OptimizeResult): SavedPlan {
  const flat = applyResultToPlan(optimizerView(saved), result);
  const s = saved.strategy;
  const cp = flat.customPolicy!;
  // A no-conversion result (conversionsDisabled) keeps "Optimizer decides": the choice is still the
  // optimizer's, and the result's frozen settings already turn conversions off.
  const optimizer = { ...s.optimizer, goal: result.goal };
  const next: SavedPlan = {
    ...factsFromFlat(flat),
    ...(saved.balancesAsOfYear != null ? { balancesAsOfYear: saved.balancesAsOfYear } : {}),
    strategy: {
      ...s,
      active: 'optimizer',
      optimizer,
      result: {
        policy: { windows: cp.windows },
        goal: result.goal,
        inputKey: '',
        settings: cp.settings!,
        optimizedBy: 'optimizer',
        conversionBaseline: flat.conversionBaselinePolicy ? { windows: flat.conversionBaselinePolicy.windows } : undefined,
        solvedSpendingMultiplier: flat.solvedSpendingMultiplier,
        capSized: true,
        asOfYear: asOfYear(),
      },
    },
  };
  next.strategy.result!.inputKey = savedOptimizerKey(next);
  return next;
}

/** Maps a flat (pre-v35) plan into slots. The projection is unchanged: the active slot is the one
 *  the flat plan was showing, and an optimizer result keeps its frozen settings. `fresh` says
 *  whether the flat plan's result was current; it stays current under the new key. */
export function fromFlat(flat: Plan, fresh: boolean): SavedPlan {
  const cp = flat.customPolicy;
  const hasResult = cp?.source === 'optimizer';
  const settings = toSettings(flat.conversion);
  const goal = (flat.optimizedForGoal ?? (cp?.goal as UserGoal | undefined) ?? 'max-end-balance') as UserGoal;
  const decides = flat.conversion.optimize ?? true;

  // A flat plan without a result showed its conversion mode with optimize:true still blocking
  // pre-retirement conversions. Keep that: drop schedule ages before anyone retires.
  let manualConversion = settings;
  if (!hasResult && decides && settings.mode === 'manual') {
    const firstRetire = firstRetirementAgeA(flat);
    manualConversion = {
      ...settings,
      manualSchedule: Object.fromEntries(Object.entries(settings.manualSchedule).filter(([age]) => Number(age) >= firstRetire)),
    };
  }

  const strategy: Strategy = {
    active: hasResult ? 'optimizer' : 'manual',
    manual: {
      preset: flat.withdrawalStrategy,
      customWindows: cp && !hasResult ? cp.windows : undefined,
      withdrawalBracketCeiling: flat.withdrawalBracketCeiling,
      conversion: { ...manualConversion, manualSchedule: { ...manualConversion.manualSchedule } },
      payTaxFromBrokerage: flat.payTaxFromBrokerage,
    },
    optimizer: {
      goal,
      optimizerDecidesConversions: decides,
      // Each slot gets its own copy: they are edited independently from here on.
      conversion: { ...settings, manualSchedule: { ...settings.manualSchedule } },
      payTaxFromBrokerage: flat.payTaxFromBrokerage,
      legacyTargetTaxAdjReal: flat.assumptions.legacyTargetTaxAdjReal ?? 0,
      ...(flat.allowEarlyWithdrawals != null ? { allowEarlyWithdrawals: flat.allowEarlyWithdrawals } : {}),
    },
  };
  const saved: SavedPlan = { ...factsFromFlat(flat), strategy };
  if (hasResult) {
    const result: OptimizerResult = {
      policy: { windows: cp.windows },
      goal,
      inputKey: '',
      settings: cp.settings ?? liveSettings(flat),
      optimizedBy: flat.optimizedBy ?? 'optimizer',
      mcTuning: flat.mcTuning,
      conversionBaseline: flat.conversionBaselinePolicy ? { windows: flat.conversionBaselinePolicy.windows } : undefined,
      solvedSpendingMultiplier: flat.solvedSpendingMultiplier,
    };
    saved.strategy.result = result;
    result.inputKey = fresh ? savedOptimizerKey(saved) : (cp.inputKey ?? 'pre-v35-stale');
  }
  return saved;
}

/** A new user's plan: the blank defaults, no result yet, "Set it myself" active. Its balances are
 *  this session's Jan 1 (absent in 2026), so a new or reset plan never shows the balances notice. */
export function defaultSavedPlan(): SavedPlan {
  return stampBalances(fromFlat(defaultPlan(), false));
}
