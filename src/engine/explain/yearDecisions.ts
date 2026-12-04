import { fmtUSD } from '../../lib/format';
import type { SpillKind } from '../withdrawal';
import type { Plan } from '../../schemas/plan';
import type { ProjectionRow } from '../projection';
import { acaCostOfConversion, acaEdge, acaEdgeLabel, acaPremiumAt, acaYear } from './acaContext';

export type DecisionCode =
  | 'conv-bracket-headroom'
  | 'conv-trad-cap'
  | 'conv-optimizer-policy'
  | 'conv-policy-zero'
  | 'conv-with-trad-wd'
  | 'conv-during-rmd'
  | 'qcd-rmd'
  | 'wd-policy-spill'
  | 'wd-bracket-override'
  | 'wd-bracketfill-room'
  | 'irmaa-tier'
  | 'aca-cliff';

export interface YearDecision {
  year: number;
  ageA: number;
  code: DecisionCode;
  severity: 'info' | 'caution' | 'warning';
  /** True when this constraint is what set the actual number, not just contextual commentary. */
  binding: boolean;
  text: string;
  amounts?: Record<string, number>;
}

export interface YearDecisionContext {
  year: number;
  ageA: number;
  // Conversion
  conv: number;
  /** convAmt was explicitly pinned to 0 (not undefined — undefined releases the path). */
  convPolicyZero: boolean;
  /** True when a policy window set convAmt explicitly (optimizer or manual schedule), not bracket-fill formula. */
  convOptimizerSet: boolean;
  headroomNominal: number;
  maxConv: number;
  ceilForConv: number;
  baseOrdIncome: number;
  tradBalance: number;
  // Withdrawal
  wdTax: number;
  wdTrd: number;
  wdRth: number;
  gap: number;
  /** RMD that reached the household as taxable income (the gross RMD less any QCD that satisfied it). */
  rmdTaxable: number;
  /** Gross RMD, QCD paid to charity this year, and the part of that QCD beyond the RMD. Optional: absent = no QCD. */
  rmdGross?: number;
  qcd?: number;
  qcdBeyondRmd?: number;
  /** Part of the QCD taxed under the §408(d)(8)(A) anti-abuse rule. */
  qcdTaxable?: number;
  bracketOverridden: boolean;
  spill?: { kind: SpillKind; amount: number; tradCap?: number };
  /** Active window percentages, present when a blend-policy window covers this age. */
  spillWindow?: { pctTaxable: number; pctTraditional: number; pctRoth: number };
  // Bracketfill withdrawal preset
  isActiveBracketfill: boolean;
  bracketfillRoom: number;
}

// ---------------------------------------------------------------------------
// Conversion notes
// ---------------------------------------------------------------------------

function convBracketHeadroom(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, headroomNominal, ceilForConv, baseOrdIncome, conv } = ctx;
  return {
    year, ageA,
    code: 'conv-bracket-headroom',
    severity: 'info',
    binding: true,
    text: `Age ${ageA} — the bracket ceiling was the binding limit on this conversion. ` +
      `${fmtUSD(headroomNominal)} of room remained below the ${fmtUSD(ceilForConv)} ceiling ` +
      `after ${fmtUSD(baseOrdIncome)} of other ordinary income, ` +
      `and ${fmtUSD(conv)} was converted — the full available headroom.`,
    amounts: { headroomNominal, ceilForConv, baseOrdIncome, conv },
  };
}

function convTradCap(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, headroomNominal, maxConv, conv } = ctx;
  return {
    year, ageA,
    code: 'conv-trad-cap',
    severity: 'info',
    binding: true,
    text: `Age ${ageA} — the pre-tax balance was the binding limit on this conversion. ` +
      `${fmtUSD(headroomNominal)} of bracket room was available, ` +
      `but only ${fmtUSD(maxConv)} remained in the pre-tax account, ` +
      `so ${fmtUSD(conv)} was converted.`,
    amounts: { headroomNominal, maxConv, conv },
  };
}

function convOptimizerPolicy(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, conv, headroomNominal } = ctx;
  const unused = Math.max(0, headroomNominal - conv);
  return {
    year, ageA,
    code: 'conv-optimizer-policy',
    severity: 'info',
    binding: true,
    text: `Age ${ageA} — your strategy set this year's conversion to ${fmtUSD(conv)}, ` +
      `leaving ${fmtUSD(unused)} of the ${fmtUSD(headroomNominal)} available below the next bracket ceiling unused.`,
    amounts: { conv, headroomNominal, unused },
  };
}

function convPolicyZero(ctx: YearDecisionContext): YearDecision {
  const { ageA, year } = ctx;
  return {
    year, ageA,
    code: 'conv-policy-zero',
    severity: 'info',
    binding: true,
    text: `Age ${ageA} — no Roth conversion was made. ` +
      `Your strategy sets the conversion amount to zero for this year.`,
    amounts: {},
  };
}

function convWithTradWd(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, conv, headroomNominal, ceilForConv, baseOrdIncome, gap, wdTax, wdRth, wdTrd } = ctx;
  return {
    year, ageA,
    code: 'conv-with-trad-wd',
    severity: 'info',
    binding: false,
    text: `Age ${ageA} — a Roth conversion and a pre-tax withdrawal are not in conflict. ` +
      `The conversion is sized first: ${fmtUSD(headroomNominal)} of bracket room remained ` +
      `below the ${fmtUSD(ceilForConv)} ceiling after ${fmtUSD(baseOrdIncome)} of other ordinary income, ` +
      `and ${fmtUSD(conv)} was converted. ` +
      `The withdrawal happens after, and funds a different need: of the ${fmtUSD(gap)} spending gap, ` +
      `${fmtUSD(wdTax)} came from taxable and ${fmtUSD(wdRth)} from Roth, ` +
      `leaving ${fmtUSD(wdTrd)} to draw from pre-tax. ` +
      `Converting more would not have reduced the withdrawal — it would have added to it, ` +
      `because conversion tax is part of the same gap.`,
    amounts: { conv, headroomNominal, ceilForConv, baseOrdIncome, gap, wdTax, wdRth, wdTrd },
  };
}

function convDuringRmd(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, rmdTaxable, tradBalance, ceilForConv, headroomNominal, conv, gap } = ctx;
  return {
    year, ageA,
    code: 'conv-during-rmd',
    severity: 'info',
    binding: false,
    text: `Age ${ageA} — the RMD came first and shrank the conversion. ` +
      `Your ${fmtUSD(rmdTaxable)} RMD is mandatory ordinary income and consumed that much bracket space ` +
      `before any conversion was considered; it also reduced the convertible pre-tax balance to ${fmtUSD(tradBalance)}. ` +
      `What remained below the ${fmtUSD(ceilForConv)} ceiling was ${fmtUSD(headroomNominal)}, ` +
      `and ${fmtUSD(conv)} was converted. ` +
      `The RMD is spending money, not a withdrawal, so it offsets your ${fmtUSD(gap)} of spending ` +
      `rather than appearing in the withdrawal columns.`,
    amounts: { rmdTaxable, tradBalance, ceilForConv, headroomNominal, conv, gap },
  };
}

function qcdRmd(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, rmdTaxable } = ctx;
  const qcd = ctx.qcd ?? 0;
  const beyond = ctx.qcdBeyondRmd ?? 0;
  const gross = ctx.rmdGross ?? 0;
  const covered = qcd - beyond;
  const taxed = ctx.qcdTaxable ?? 0;
  const rmdPart = gross > 1
    ? `It covered ${fmtUSD(covered)} of your ${fmtUSD(gross)} required withdrawal, so only ${fmtUSD(rmdTaxable)} of it counted as income` +
      (beyond > 1 ? `, and a further ${fmtUSD(beyond)} went to charity beyond the requirement.` : '.')
    : 'No withdrawal was required yet, so none of it counted toward an RMD.';
  return {
    year, ageA,
    code: 'qcd-rmd',
    severity: 'info',
    binding: false,
    text: taxed > 1
      ? `Age ${ageA} — ${fmtUSD(qcd)} went straight from your IRA to charity as a QCD. ${fmtUSD(taxed)} of it was taxed anyway: ` +
        `deductible IRA contributions made from age 70½ reduce the tax-free amount (IRC §408(d)(8)). ${rmdPart}`
      : `Age ${ageA} — ${fmtUSD(qcd)} went straight from your IRA to charity as a QCD, so it was not taxed. ${rmdPart}`,
    amounts: { qcd, qcdBeyondRmd: beyond, rmdGross: gross, rmdTaxable, ...(taxed > 0 ? { qcdTaxable: taxed } : {}) },
  };
}

// ---------------------------------------------------------------------------
// Withdrawal notes
// ---------------------------------------------------------------------------

function spillReasonText(kind: SpillKind, ageA: number, spill: YearDecisionContext['spill']): string {
  switch (kind) {
    case 'no-window':
      return `age ${ageA} is not covered by any window in your policy`;
    case 'trad-cap':
      return `the window's traditional cap (${fmtUSD(spill?.tradCap ?? 0)}) limits this account`;
    case 'pct-unhonorable':
      return `account balances are too small to fill the requested percentages`;
    case 'balance-exhausted':
      return `all eligible accounts were exhausted`;
  }
}

function wdPolicySpill(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, spill, spillWindow, gap, wdTax, wdTrd, wdRth } = ctx;
  if (!spill) throw new Error('wdPolicySpill called without spill');
  const totalWd = wdTax + wdTrd + wdRth;
  const pctTax = totalWd > 0 ? Math.round((wdTax / totalWd) * 100) : 0;
  const pctTrd = totalWd > 0 ? Math.round((wdTrd / totalWd) * 100) : 0;
  const pctRth = totalWd > 0 ? Math.round((wdRth / totalWd) * 100) : 0;
  const windowDesc = spillWindow
    ? `The window asks for ${Math.round(spillWindow.pctTaxable * 100)}% taxable / ` +
      `${Math.round(spillWindow.pctTraditional * 100)}% pre-tax / ` +
      `${Math.round(spillWindow.pctRoth * 100)}% Roth, but `
    : 'Your policy could not be honored: ';
  const reason = spillReasonText(spill.kind, ageA, spill);
  return {
    year, ageA,
    code: 'wd-policy-spill',
    severity: 'caution',
    binding: true,
    text: `Age ${ageA} — your withdrawal split could not be honored. ` +
      windowDesc +
      `${fmtUSD(spill.amount)} of the ${fmtUSD(gap)} needed could not be drawn that way — ` +
      `${reason}. ` +
      `The shortfall was refilled taxable → pre-tax → Roth, ` +
      `which is why the actual split is ${pctTax}/${pctTrd}/${pctRth}.`,
    amounts: { spillAmount: spill.amount, gap, wdTax, wdTrd, wdRth },
  };
}

function wdBracketOverride(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, wdTrd, gap, wdTax, wdRth } = ctx;
  return {
    year, ageA,
    code: 'wd-bracket-override',
    severity: 'caution',
    binding: true,
    text: `Age ${ageA} — the bracket-fill ceiling was overridden. ` +
      `Taxable and Roth accounts could not cover the ${fmtUSD(gap)} spending need on their own, ` +
      `so ${fmtUSD(wdTrd)} was drawn from the pre-tax account past the bracket ceiling. ` +
      `Taxable covered ${fmtUSD(wdTax)} and Roth ${fmtUSD(wdRth)}.`,
    amounts: { gap, wdTrd, wdTax, wdRth },
  };
}

function wdBracketfillRoom(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, bracketfillRoom, ceilForConv } = ctx;
  return {
    year, ageA,
    code: 'wd-bracketfill-room',
    severity: 'info',
    binding: false,
    text: `Age ${ageA} — the withdrawal preset filled the bracket up to ${fmtUSD(ceilForConv)}. ` +
      `${fmtUSD(bracketfillRoom)} of room remained after the pre-tax draw; ` +
      `remaining spending came from Roth and taxable.`,
    amounts: { bracketfillRoom, ceilForConv },
  };
}

// ---------------------------------------------------------------------------
// Who set the conversion (F10)
// ---------------------------------------------------------------------------

/** The projection only knows that a policy window pinned `convAmt`, not whose window it was, so
 *  `conv-optimizer-policy` and `conv-policy-zero` are built source-neutral. This names the source
 *  (`plan.customPolicy.source`): the optimizer's result or the user's own schedule. Absent = left neutral.
 *  With `ctx`, an optimizer note names the driver the optimizer priced in that year when the row shows
 *  one (today: the ACA premium), instead of a generic multi-year reason that would not match the choice. */
export function attributeConversionNotes(
  notes: YearDecision[],
  source: 'optimizer' | 'manual' | undefined,
  ctx?: { plan: Plan; rows: ProjectionRow[] },
): YearDecision[] {
  if (!source) return notes;
  const rowAt = (ageA: number) => ctx?.rows.find((r) => r.ageA === ageA);
  return notes.map((n) => {
    if (n.code === 'conv-optimizer-policy') {
      const { conv, headroomNominal, unused } = n.amounts ?? {};
      const head = `Age ${n.ageA} — ${source === 'optimizer' ? 'the optimizer' : 'your schedule'} set this year's conversion to ${fmtUSD(conv ?? 0)}, ` +
        `leaving ${fmtUSD(unused ?? 0)} of the ${fmtUSD(headroomNominal ?? 0)} available below the next bracket ceiling unused.`;
      if (source !== 'optimizer') return { ...n, text: head + ` This is the amount your schedule asks for; the bracket ceiling does not size it.` };
      const row = rowAt(n.ageA);
      const aca = row && ctx ? acaConversionText(ctx.plan, row, conv ?? 0) : null;
      return {
        ...n,
        text: aca ?? head + ` The multi-year model determined that converting more here would reduce projected after-tax wealth. ` +
          `The optimizer evaluates all years simultaneously — the trade-off is driven by future-year tax ` +
          `interactions (RMD pressure, IRMAA tiers, bracket shifts after one spouse passes) ` +
          `that are not visible in this row alone.`,
      };
    }
    if (n.code === 'conv-policy-zero') {
      const row = source === 'optimizer' ? rowAt(n.ageA) : undefined;
      const aca = row && ctx ? acaPauseText(ctx.plan, row) : null;
      return {
        ...n,
        text: `Age ${n.ageA} — no Roth conversion was made. ` + (source === 'optimizer'
          ? aca ?? `The optimizer chose zero for this year as part of its multi-year schedule; see the optimization rationale for the trade-offs it weighed.`
          : `Your schedule sets the conversion amount to zero for this year.`),
      };
    }
    if (n.code === 'conv-with-trad-wd' && source === 'optimizer') {
      // The optimizer sets the conversion and the split together; "sized first against bracket room" is the
      // bracket-fill mode's order, not how this conversion was chosen.
      const { conv = 0, gap = 0, wdTax = 0, wdRth = 0, wdTrd = 0 } = n.amounts ?? {};
      return {
        ...n,
        text: `Age ${n.ageA} — a Roth conversion and a pre-tax withdrawal in the same year are not in conflict. ` +
          `The optimizer sets both together: of the ${fmtUSD(gap)} spending gap, ${fmtUSD(wdTax)} came from taxable, ` +
          `${fmtUSD(wdRth)} from Roth and ${fmtUSD(wdTrd)} from pre-tax, and the ${fmtUSD(conv)} conversion moved more pre-tax money to Roth. ` +
          `Converting more would not have reduced the withdrawal — conversion tax is part of the same gap.`,
      };
    }
    return n;
  });
}

/** Why the optimizer stopped a conversion where it did, when an ACA threshold or premium explains it. */
function acaConversionText(plan: Plan, row: ProjectionRow, conv: number): string | null {
  const y = acaYear(plan, row);
  if (!y) return null;
  const cost = acaCostOfConversion(plan, y, row);
  const edge = acaEdge(y);
  if (!edge && cost < 100) return null;
  const parts = [`Age ${row.ageA} — the optimizer converted ${fmtUSD(conv)} while the household is on ACA coverage.`];
  if (edge) {
    const over = acaPremiumAt(plan, y, edge.limit + 1, row.inflationFactor);
    parts.push(`It stopped ${fmtUSD(edge.gap)} below ${acaEdgeLabel(edge.kind, edge.limit)}: one more dollar of income would raise the ACA premium from ${fmtUSD(y.premium)} to ${fmtUSD(over)}.`);
  }
  if (cost >= 100) {
    parts.push(`The conversion raises this year's ACA premium by about ${fmtUSD(cost)} (to ${fmtUSD(y.premium)}); the optimizer accepts that because moving this money to Roth is worth more over the plan.`);
  }
  return parts.join(' ');
}

/** Why the optimizer converted nothing in an ACA year: what the next converted dollar would cost in premium. */
function acaPauseText(plan: Plan, row: ProjectionRow): string | null {
  const y = acaYear(plan, row);
  if (!y) return null;
  if (y.zone === 'medicaid') {
    const at = acaPremiumAt(plan, y, y.medicaidTop + 1, row.inflationFactor);
    return `The household is on ACA coverage and its ACA MAGI of ${fmtUSD(y.magi)} is inside the Medicaid range (under 133% FPL, ${fmtUSD(y.medicaidTop)}), so the premium is $0. ` +
      `Converting more than ${fmtUSD(y.medicaidTop - y.magi)} would start a premium of about ${fmtUSD(at)}, so the optimizer leaves conversions for later years.`;
  }
  if (y.zone === 'subsidized') {
    const perDollar = (acaPremiumAt(plan, y, y.magi + 1_000 * row.inflationFactor, row.inflationFactor) - y.premium) / (1_000 * row.inflationFactor);
    return `The household is on ACA coverage, where each extra dollar of income also costs about ${Math.round(perDollar * 100)}¢ of ACA premium on top of tax; ` +
      `the optimizer found converting here not worth that cost.`;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Public builder
// ---------------------------------------------------------------------------

export function buildYearDecisions(ctx: YearDecisionContext): YearDecision[] {
  const notes: YearDecision[] = [];

  if (ctx.conv > 1) {
    // Exactly one binding conversion-sizing note per year.
    // Use a $1 epsilon: convBracketHeadroom fires only when conv actually reached the bracket ceiling;
    // convTradCap only when conv hit the trad balance; otherwise the optimizer chose an intermediate amount.
    const EPS = 1;
    const hitHeadroom = ctx.conv >= ctx.headroomNominal - EPS;
    const hitTradCap  = !hitHeadroom && ctx.conv >= ctx.maxConv - EPS;
    const bindingConv = hitHeadroom
      ? convBracketHeadroom(ctx)
      : hitTradCap || !ctx.convOptimizerSet
        ? convTradCap(ctx)
        : convOptimizerPolicy(ctx);
    notes.push(bindingConv);

    // Non-binding pattern callouts (can coexist).
    if (ctx.wdTrd > 1) notes.push(convWithTradWd(ctx));
    if (ctx.rmdTaxable > 1) notes.push(convDuringRmd(ctx));
  } else if (ctx.convPolicyZero) {
    notes.push(convPolicyZero(ctx));
  }

  if ((ctx.qcd ?? 0) > 1) notes.push(qcdRmd(ctx));

  // At most one binding withdrawal-sizing note per year.
  if (ctx.spill && ctx.spill.amount > 0.01) {
    notes.push(wdPolicySpill(ctx));
  } else if (ctx.bracketOverridden) {
    notes.push(wdBracketOverride(ctx));
  }

  // Non-binding bracketfill informational note.
  if (ctx.isActiveBracketfill && ctx.bracketfillRoom > 1) {
    notes.push(wdBracketfillRoom(ctx));
  }

  return notes;
}
