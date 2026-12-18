import { z } from 'zod';

/** Default bracket ceiling: the 2026 MFJ top of 12%. A bracket ID, not a dollar promise: the engine maps
 *  it to the same bracket in the session's law year (2027 law-year plan, D4). A literal, so schema
 *  parsing never depends on the date. */
const BRACKET_12_TOP_MFJ = 100_800;

export const GrowthRateSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('cpi') }),
  z.object({ mode: z.literal('offset'), delta: z.number() }),
  z.object({ mode: z.literal('fixed'), rate: z.number() }),
]);
export type GrowthRate = z.infer<typeof GrowthRateSchema>;

export function resolveGrowthRate(gr: GrowthRate, inflation: number): number {
  if (gr.mode === 'cpi') return inflation;
  if (gr.mode === 'offset') return inflation + gr.delta;
  return gr.rate;
}

export const EndRuleSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('life') }),
  z.object({ mode: z.literal('lastSurvivor') }),
  /**
   * Fixed age in the owner's frame. For `whose: 'Household'`, this is Person A's age.
   */
  z.object({ mode: z.literal('age'), age: z.number().int().min(0).max(115) }),
  /**
   * Period-certain: `n` payments starting at `startAge`. Resolves to `startAge + n - 1`.
   * n is the number of payments, not an offset — {startAge:65, n:1} pays only at age 65.
   */
  z.object({ mode: z.literal('years'), n: z.number().int().min(1).max(60) }),
]);
export type EndRule = z.infer<typeof EndRuleSchema>;

export const PersonSchema = z.object({
  name: z.string().min(1),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  retirementAge: z.number().int().min(40).max(80),
  /** Mortality age and projection horizon for this person. The simulation runs to the later of all
   *  persons' plan-through ages. Streams tagged to this person stop (or reduce) when this age is
   *  reached, filing status shifts to Single, and their IRA rolls to the surviving spouse. */
  planThroughAge: z.number().int().min(60).max(115),
  ssPIA: z.number().nonnegative(),
  ssClaimAge: z.number().int().min(62).max(70),
});
export type Person = z.infer<typeof PersonSchema>;

export const AssumptionsSchema = z.object({
  /** Per-bucket expected annual growth rates. Replaces the old single preRetReturn/postRetReturn. */
  taxableReturn: z.number().default(0.055),
  /** Fraction of taxableReturn paid as dividends/interest each year (taxed annually, reinvested at cost basis). 0 = defer all gains until withdrawal. */
  taxableDivYield: z.number().min(0).max(1).default(0),
  /** Fraction of taxableDivYield that is qualified dividends (taxed at LTCG rates). Remainder is ordinary income. */
  taxableQualifiedPct: z.number().min(0).max(1).default(0.80),
  /** Fraction of the taxable balance paid as IRC §103 tax-exempt interest (munis held in the
   *  brokerage). Excluded from federal AGI but added back for SS provisional income, ACA MAGI,
   *  and IRMAA MAGI. Reinvested annually (adds to basis) like taxableDivYield. */
  taxableExemptYield: z.number().min(0).max(1).default(0),
  /** Share of taxableExemptYield interest taxable by the resident state.
   *  1 = out-of-state bonds (default); 0 = in-state / state-exempt. */
  taxableExemptStatePct: z.number().min(0).max(1).default(1),
  /** Share of the taxable account's annual yield (dividends + tax-exempt interest) paid out as
   *  spendable cash rather than reinvested. 0 = full DRIP (default); 1 = all yield swept to
   *  checking and spent before any shares are sold. Tax treatment is identical either way —
   *  this moves cash and cost basis, not taxable income. */
  taxableDistributePct: z.number().min(0).max(1).default(0),
  /** Blended effective rate assumed for pre-tax (401k/IRA) balances at liquidation.
   *  Applied to the entire traditional balance as a flat haircut — not a bracket calculation.
   *  Setting to 0 disables the tax-adjusted balance feature. */
  taxAdjOrdRate: z.number().min(0).max(0.6).default(0.22),
  /** Blended effective rate assumed for taxable unrealized gains at liquidation.
   *  Applied to gain above cost basis only — basis is already-taxed money and is untouched.
   *  Roth is never haircut. Setting to 0 along with taxAdjOrdRate disables tax-adjusted balance. */
  taxAdjLtcgRate: z.number().min(0).max(0.4).default(0),
  /** Minimum after-tax portfolio value to leave at Plan Through Age, in today's dollars.
   *  Constrains the max-sustainable-spending search only; ignored by other goals.
   *  Measured on endTaxAdjustedReal (haircut by taxAdjOrdRate / taxAdjLtcgRate) — the same
   *  quantity the inner optimizer maximizes, so constraint and objective are commensurate.
   *  0 (default) = unconstrained, byte-identical to pre-existing behavior. */
  legacyTargetTaxAdjReal: z.number().nonnegative().default(0),
  tradReturn: z.number().default(0.055),
  rothReturn: z.number().default(0.055),
  /** Expected annual growth of owned HSA balances. Absent = tradReturn.
   *  Optional (not .default) so old saved plans keep their optimizer key. */
  hsaReturn: z.number().optional(),
  inflation: z.number(),
  // ACA marketplace premium modeling (pre-Medicare gap years)
  modelACA: z.boolean().default(false),
  acaHouseholdSize: z.number().int().min(1).max(8).default(2),
  /** Annual benchmark (SLCSP) premium for the household at plan-start in today's dollars.
   *  Inflation-scaled each projection year. 0 = no ACA cost added.
   *  When acaNoSubsidy=true, this is the full premium paid with no subsidy applied. */
  acaBenchmarkPremium: z.number().nonnegative().default(0),
  /** When true, skip APTC calculation and use acaBenchmarkPremium as the full cost paid.
   *  Use for COBRA, employer retiree coverage, or income above subsidy range. */
  acaNoSubsidy: z.boolean().default(false),
  /** Age at which Person A enters the ACA marketplace. Defaults to their retirement age.
   *  Set later than retirement age for COBRA or continued spouse/employer coverage. */
  acaStartAgeA: z.number().int().min(0).max(64).optional(),
  /** Age at which Person B enters the ACA marketplace. Defaults to their retirement age. */
  acaStartAgeB: z.number().int().min(0).max(64).optional(),
});
export type Assumptions = z.infer<typeof AssumptionsSchema>;

export const PersonPortfolioSchema = z.object({
  taxable: z.number().nonnegative(),
  taxableBasis: z.number().nonnegative().default(0),
  traditional: z.number().nonnegative(),
  roth: z.number().nonnegative(),
  annualContribution: z.number().nonnegative(),
  // Annual % growth of this person's contribution while still working (e.g. 0.03 = +3%/yr).
  contribGrowth: GrowthRateSchema.default({ mode: 'cpi' }),
  // How each year's contribution splits across buckets for this person (must sum to ~1)
  contribSplit: z.object({
    taxable: z.number().min(0).max(1),
    traditional: z.number().min(0).max(1),
    roth: z.number().min(0).max(1),
  }),
  // Spousal IRA (IRC §219(c)): contribution this person receives in years where they are
  // retired but their spouse is still working. 0 = none (default). The engine caps it at the
  // CPI-indexed IRA limit for their age; it bypasses contribSplit because a spousal
  // contribution is IRA-only — it cannot go to a taxable brokerage or a workplace plan.
  //
  // NOT auto-derived, and deliberately so: eligibility turns on the working spouse's earned
  // income and on the Roth/deductibility MAGI phaseouts, and the engine models no wage income
  // during accumulation. Only the user knows those numbers.
  //
  // Optional (like acaStartAgeA) rather than .default(0): absent is exactly the pre-existing
  // behavior, so old persisted plans parse unchanged and need no data migration.
  spousalContribution: z.number().nonnegative().optional(),
  spousalTarget: z.enum(['traditional', 'roth']).optional(),
  // Owned health savings account (HSA). HSAs are individual, so these sit per person. All
  // optional for the same reason as spousalContribution: absent is exactly the pre-existing
  // behavior and old plans need no migration.
  /** HSA balance at plan start. */
  hsa: z.number().nonnegative().optional(),
  /** Annual contribution in today's dollars; the engine caps it at the legal limit. */
  hsaContribution: z.number().nonnegative().optional(),
  /** Coverage tier. Absent = 'self'. The family limit is shared by spouses. */
  hsaCoverage: z.enum(['self', 'family']).optional(),
  /** Keep contributing after retiring (before 65) on an HSA-eligible ACA plan. */
  hsaContribInRetirement: z.boolean().optional(),
  /** Unreimbursed past qualified medical expenses (shoebox receipts), claimable tax-free. */
  hsaReceipts: z.number().nonnegative().optional(),
  /** Roth contributions plus conversions older than five years: the part of the Roth balance that
   *  comes out tax- and penalty-free before 59½. Absent = no cap (every pre-59½ Roth draw is free,
   *  the pre-v39 behavior). */
  rothBasis: z.number().nonnegative().optional(),
});
export type PersonPortfolio = z.infer<typeof PersonPortfolioSchema>;

export const HsaPolicySchema = z.object({
  /** Owner's age from which the HSA pays medical-tagged spending (and IRMAA at 65+).
   *  0 = always pay. Absent policy = 65. Before this age medical bills are paid from other
   *  accounts and logged as receipts. */
  payMedicalFromAge: z.number().int().min(0).max(120),
});
export type HsaPolicy = z.infer<typeof HsaPolicySchema>;

/** One rung of a TIPS ladder: a Treasury inflation-protected bond held to maturity. */
export const TipsRungSchema = z.object({
  id: z.string(),
  /** Calendar year the bond matures. */
  maturityYear: z.number().int().min(1990).max(2200),
  /** Today's inflation-adjusted principal (the figure on a brokerage statement). */
  adjustedPrincipal: z.number().positive(),
  /** Par (original face) value. Sets the deflation floor at maturity. Absent = adjustedPrincipal. */
  faceValue: z.number().positive().optional(),
  /** Fixed real coupon, e.g. 0.0125. */
  couponRate: z.number().min(0).max(0.2),
  account: z.enum(['taxable', 'traditional', 'roth']),
  /** Whose IRA holds it. Only meaningful for traditional rungs (it sets the RMD owner). */
  whose: z.enum(['A', 'B', 'Household']),
}).refine((r) => r.account !== 'traditional' || r.whose !== 'Household', {
  message: 'A pre-tax rung must belong to Person A or Person B',
  path: ['whose'],
});
export type TipsRung = z.infer<typeof TipsRungSchema>;

export const TipsLadderSchema = z.object({
  rungs: z.array(TipsRungSchema),
  /** True (or absent): the account balances entered already include these bonds, so the engine
   *  carves them out. False: they are on top of the entered balances. */
  balancesIncludeLadder: z.boolean().optional(),
});
export type TipsLadder = z.infer<typeof TipsLadderSchema>;

export const PortfolioSchema = z.object({
  personA: PersonPortfolioSchema,
  personB: PersonPortfolioSchema.optional(),
  hsaPolicy: HsaPolicySchema.optional(),
  /** Optional TIPS ladder. Absent (or no rungs) is exactly the pre-ladder behavior. */
  tipsLadder: TipsLadderSchema.optional(),
});
export type Portfolio = z.infer<typeof PortfolioSchema>;

/** Derived household totals from per-person portfolios. */
export const householdTotals = (p: Portfolio) => {
  const a = p.personA;
  const b = p.personB;
  return {
    taxable: a.taxable + (b?.taxable ?? 0),
    traditional: a.traditional + (b?.traditional ?? 0),
    roth: a.roth + (b?.roth ?? 0),
    contribA: a.annualContribution,
    contribB: b?.annualContribution ?? 0,
  };
};

export const IncomeStreamSchema = z.object({
  id: z.string(),
  description: z.string(),
  whose: z.enum(['A', 'B', 'Household']),
  type: z.enum(['SS', 'Pension', 'Annuity', 'MuniBond', 'VA', 'Other']),
  startAge: z.number().int().min(0).max(110),
  end: EndRuleSchema,
  survivorPct: z.number().min(0).max(1),
  annualAmount: z.number().nonnegative(),
  growthPct: GrowthRateSchema,
  taxablePct: z.number().min(0).max(1),
  stateTaxablePct: z.number().min(0).max(1).default(1),
});
export type IncomeStream = z.infer<typeof IncomeStreamSchema>;

export const LumpSumEventSchema = z.object({
  id: z.string(),
  description: z.string(),
  whose: z.enum(['A', 'B', 'Household']),
  bucket: z.enum(['taxable', 'inheritedPreTaxIRA', 'inheritedRoth', 'inheritedHSA']),
  age: z.number().int().min(0).max(115),
  amount: z.number().nonnegative(),
  // inheritedPreTaxIRA only: the original owner had reached their RMD start age, so annual RMDs
  // are due in years 1..9 on top of the 10-year deadline. Absent === false === pre-v32 behavior.
  ownerStartedRmds: z.boolean().optional(),
});
export type LumpSumEvent = z.infer<typeof LumpSumEventSchema>;

export const ExpenseStreamSchema = z.object({
  id: z.string(),
  description: z.string(),
  whose: z.enum(['A', 'B', 'Household']),
  startAge: z.number().int().min(0).max(110),
  end: EndRuleSchema,
  survivorPct: z.number().min(0).max(1),
  annualAmount: z.number().nonnegative(),
  inflationPct: GrowthRateSchema,
  // Spending tag. Absent === 'general' === pre-v36 behavior. 'medical' rows can be paid from an HSA;
  // 'charitable' rows are QCD-eligible. Optional with no default so existing saved plans keep their
  // optimizer key (a default would change every key and mark saved results stale).
  category: z.enum(['general', 'medical', 'charitable']).optional(),
  // Charitable rows only: false when the gift is not paid directly to a public charity (donor-advised
  // fund, private foundation), which excludes it from QCD. Absent === true.
  qcd: z.boolean().optional(),
  // True: spending scaling (Max Spending, the What-If spending slider, Monte Carlo) leaves this row's
  // amount unchanged, e.g. gifts capped at the annual exclusion. Absent === false === pre-v39 behavior.
  fixedAmount: z.boolean().optional(),
});
export type ExpenseStream = z.infer<typeof ExpenseStreamSchema>;

export const ConversionParamsSchema = z.object({
  mode: z.enum(['off', 'manual', 'auto-window', 'bracket-fill']),
  startAge: z.number().int().default(65),
  endAge: z.number().int().default(72),
  autoAmount: z.number().nonnegative().default(70000),
  bracketCeiling: z.number().nonnegative().default(BRACKET_12_TOP_MFJ),
  manualSchedule: z.record(z.string(), z.number()).default({}),
  // When true (default), the optimizer freely searches Roth conversion amounts, overriding `mode`.
  // When false, the optimizer leaves conversions to `mode` (skips the conversion search dimension).
  optimize: z.boolean().default(true),
});
export type ConversionParams = z.infer<typeof ConversionParamsSchema>;

export const WithdrawalStrategySchema = z.enum(['taxfirst', 'rothfirst', 'tradfirst', 'proportional', 'bracketfill']);

export const ResultSettingsSchema = z.object({
  conversion: ConversionParamsSchema,
  payTaxFromBrokerage: z.boolean(),
  withdrawalStrategy: WithdrawalStrategySchema,
  withdrawalBracketCeiling: z.number().nonnegative(),
});
export type ResultSettings = z.infer<typeof ResultSettingsSchema>;

export const BlendWindowSchema = z.object({
  fromAge: z.number().int(),
  toAge: z.number().int(),
  pctTaxable: z.number().min(0).max(1),
  pctTraditional: z.number().min(0).max(1),
  pctRoth: z.number().min(0).max(1),
  tradCap: z.number().nonnegative().optional(),
  convAmt: z.number().nonnegative().optional(),
});
export const BlendPolicySchema = z.object({
  windows: z.array(BlendWindowSchema).min(1),
  source: z.enum(['optimizer', 'manual']).optional(),
  goal: z.string().optional(),
  inputKey: z.string().optional(),
  /** Strategy settings the optimizer ran with. While this optimizer result is active, projection
   *  uses these instead of the live fields, so strategy edits don't move the charts until
   *  Re-optimize. Facts always stay live. */
  settings: ResultSettingsSchema.optional(),
});
export type BlendPolicySchemaT = z.infer<typeof BlendPolicySchema>;

export const GoalSchema = z.object({
  id: z.string(),
  name: z.string(),
  targetAmount: z.number().nonnegative(),
  targetYear: z.number().int(),
  priority: z.enum(['Essential', 'Important', 'Aspirational']),
  fundingMode: z.enum(['external', 'from-plan', 'aspirational']),
  externalAccount: z.object({
    currentBalance: z.number().nonnegative(),
    monthlyContribution: z.number().nonnegative(),
    expectedReturn: z.number(),
  }).optional(),
});
export type Goal = z.infer<typeof GoalSchema>;

export const PlanSchema = z.object({
  personA: PersonSchema,
  personB: PersonSchema.optional(),
  assumptions: AssumptionsSchema,
  portfolio: PortfolioSchema,
  incomeStreams: z.array(IncomeStreamSchema).default([]),
  lumpSumEvents: z.array(LumpSumEventSchema).default([]),
  expenseStreams: z.array(ExpenseStreamSchema).default([]),
  withdrawalStrategy: WithdrawalStrategySchema,
  withdrawalBracketCeiling: z.number().nonnegative().default(BRACKET_12_TOP_MFJ),
  customPolicy: BlendPolicySchema.optional(),
  /** Optimizer-authored no-conversion counterfactual: the withdrawal ordering the optimizer
   *  finds when conversions are disabled, re-adapted to the no-conversion world. Used solely
   *  as the "without conversions" baseline for the Roth Conversion Benefit metric. Lives and
   *  dies with an optimizer-authored `customPolicy` (cleared whenever `customPolicy` is). */
  conversionBaselinePolicy: BlendPolicySchema.optional(),
  optimizedForGoal: z.enum(['max-end-balance', 'max-sustainable-spending', 'min-retirement-age']).optional(),
  /** Which surface produced the current optimizer-authored strategy. 'optimizer' = the goal
   *  optimizer on the Inputs page. 'monte-carlo' = the "Optimize for Robustness" run on the
   *  Monte Carlo page. Lives and dies with `customPolicy`. */
  optimizedBy: z.enum(['optimizer', 'monte-carlo']).optional(),
  /** Provenance detail for a Monte Carlo robustness-tuned strategy: which posture was favored
   *  and the paired before/after success rates at the settings used for the run. */
  mcTuning: z.object({
    posture: z.enum(['floor', 'balanced', 'growth']),
    before: z.number(),
    after: z.number(),
    trials: z.number(),
    equityPct: z.number(),
  }).optional(),
  /** The multiplier solved by the last max-sustainable-spending run (e.g. 1.33 = 133%).
   *  Drives the What-If Bar spending slider default so it reflects the optimized level. */
  solvedSpendingMultiplier: z.number().optional(),
  conversion: ConversionParamsSchema,
  /** When true, taxes arising from IRA withdrawals are sourced from the brokerage (taxable)
   *  account first, rather than being bundled with spending in the withdrawal strategy.
   *  Degrades gracefully to default behavior when brokerage is depleted. */
  payTaxFromBrokerage: z.boolean().default(true),
  /** Optimizer: may draw pre-tax (or Roth beyond `rothBasis`) while every owner of that money is under
   *  59½, paying the 10% early-withdrawal penalty the projection models. Absent === false: it never
   *  chooses such a draw. Optional so saved plans keep their optimizer key. */
  allowEarlyWithdrawals: z.boolean().optional(),
  state: z.string().default('IL'),
  customStateTaxRate: z.number().min(0).max(0.5).optional(),
  goals: z.array(GoalSchema).default([]),
});
export type Plan = z.infer<typeof PlanSchema>;

/** Blank starting plan — shown to new users. All values are placeholders to be replaced. */
export const defaultPlan = (): Plan => ({
  personA: {
    name: 'Person A',
    dob: '1975-01-01',
    retirementAge: 65,
    planThroughAge: 90,
    ssPIA: 0,
    ssClaimAge: 67,
  },
  personB: undefined,
  assumptions: {
    taxableReturn: 0.055,
    taxableDivYield: 0,
    taxableQualifiedPct: 0.80,
    taxableExemptYield: 0,
    taxableExemptStatePct: 1,
    taxableDistributePct: 0,
    taxAdjOrdRate: 0.22,
    taxAdjLtcgRate: 0,
    legacyTargetTaxAdjReal: 0,
    tradReturn: 0.055,
    rothReturn: 0.055,
    inflation: 0.025,
    modelACA: false,
    acaHouseholdSize: 1,
    acaBenchmarkPremium: 0,
    acaNoSubsidy: false,
  },
  portfolio: {
    personA: {
      taxable: 0,
      taxableBasis: 0,
      traditional: 0,
      roth: 0,
      annualContribution: 0,
      contribGrowth: { mode: 'cpi' },
      contribSplit: { taxable: 0.2, traditional: 0.4, roth: 0.4 },
    },
    personB: undefined,
  },
  incomeStreams: [
    { id: 'stream-default-1', description: 'New Income Stream', whose: 'Household', type: 'Other', startAge: 65, end: { mode: 'age', age: 90 }, survivorPct: 0, annualAmount: 0, growthPct: { mode: 'cpi' }, taxablePct: 1, stateTaxablePct: 1 },
  ],
  lumpSumEvents: [],
  expenseStreams: [
    { id: 'expense-default-1', description: 'New Expense', whose: 'Household', startAge: 65, end: { mode: 'age', age: 90 }, survivorPct: 1, annualAmount: 0, inflationPct: { mode: 'cpi' } },
  ],
  withdrawalStrategy: 'taxfirst',
  withdrawalBracketCeiling: BRACKET_12_TOP_MFJ,
  conversion: {
    mode: 'off',
    startAge: 65,
    endAge: 72,
    autoAmount: 70000,
    bracketCeiling: BRACKET_12_TOP_MFJ,
    manualSchedule: {},
    optimize: true,
  },
  payTaxFromBrokerage: true,
  state: 'NONE',
  goals: [],
});

/** Rich sample plan used by tests that need a fully-configured plan with realistic data. */
export const samplePlan = (): Plan => ({
  personA: {
    name: 'Person A',
    dob: '1974-05-03',
    retirementAge: 59,
    planThroughAge: 98,
    ssPIA: 44000,
    ssClaimAge: 70,
  },
  personB: {
    name: 'Person B',
    dob: '1977-08-26',
    retirementAge: 56,
    planThroughAge: 98,
    ssPIA: 18000,
    ssClaimAge: 62,
  },
  assumptions: {
    taxableReturn: 0.055,
    taxableDivYield: 0,
    taxableQualifiedPct: 0.80,
    taxableExemptYield: 0,
    taxableExemptStatePct: 1,
    taxableDistributePct: 0,
    taxAdjOrdRate: 0.22,
    taxAdjLtcgRate: 0,
    legacyTargetTaxAdjReal: 0,
    tradReturn: 0.055,
    rothReturn: 0.055,
    inflation: 0.025,
    modelACA: false,
    acaHouseholdSize: 2,
    acaBenchmarkPremium: 0,
    acaNoSubsidy: false,
  },
  portfolio: {
    personA: {
      taxable: 271000,
      taxableBasis: 135500,
      traditional: 779000,
      roth: 441000,
      annualContribution: 60000,
      contribGrowth: { mode: 'cpi' },
      contribSplit: { taxable: 0.2, traditional: 0.4, roth: 0.4 },
    },
    personB: {
      taxable: 315000,
      taxableBasis: 157500,
      traditional: 106000,
      roth: 171000,
      annualContribution: 40000,
      contribGrowth: { mode: 'cpi' },
      contribSplit: { taxable: 0.2, traditional: 0.4, roth: 0.4 },
    },
  },
  lumpSumEvents: [],
  incomeStreams: [
    { id: 'stream-ss-a', description: 'Person A SS', whose: 'A', type: 'SS', startAge: 70, end: { mode: 'age', age: 98 }, survivorPct: 0, annualAmount: 55000, growthPct: { mode: 'cpi' }, taxablePct: 1, stateTaxablePct: 1 },
    { id: 'stream-ss-b-early', description: 'Person B SS early', whose: 'B', type: 'SS', startAge: 62, end: { mode: 'age', age: 67 }, survivorPct: 0, annualAmount: 12000, growthPct: { mode: 'cpi' }, taxablePct: 1, stateTaxablePct: 1 },
    { id: 'stream-ss-b-late', description: 'Person B SS late', whose: 'B', type: 'SS', startAge: 68, end: { mode: 'age', age: 98 }, survivorPct: 0, annualAmount: 15000, growthPct: { mode: 'cpi' }, taxablePct: 1, stateTaxablePct: 1 },
  ],
  expenseStreams: [
    { id: 'core', description: 'Core Household Spending', whose: 'Household', startAge: 59, end: { mode: 'age', age: 98 }, survivorPct: 1, annualAmount: 150000, inflationPct: { mode: 'cpi' } },
  ],
  withdrawalStrategy: 'taxfirst',
  withdrawalBracketCeiling: BRACKET_12_TOP_MFJ,
  conversion: {
    mode: 'off',
    startAge: 65,
    endAge: 72,
    autoAmount: 70000,
    bracketCeiling: BRACKET_12_TOP_MFJ,
    manualSchedule: {},
    optimize: true,
  },
  payTaxFromBrokerage: true,
  state: 'IL',
  goals: [],
});
