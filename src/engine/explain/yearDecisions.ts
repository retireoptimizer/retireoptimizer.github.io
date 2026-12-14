import { fmtUSD } from '../../lib/format';
import type { SpillKind } from '../withdrawal';
import type { Plan } from '../../schemas/plan';
import type { ProjectionRow } from '../projection';
import { optimizerOwnsConversions } from './acaContext';
import { attributedNote, type YearAttribution } from './attribution';

export type DecisionCode =
  | 'conv-bracket-headroom'
  | 'conv-trad-cap'
  | 'conv-optimizer-policy'
  | 'conv-mode-amount'
  | 'conv-policy-zero'
  | 'conv-cap-exceeded'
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
  /** `wd-policy-spill` only: why the window's split could not be drawn. */
  spillKind?: SpillKind;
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

/** Bracket-fill year whose conversion the post-top-up trim lowered (docs/conversion-cap/design.md §6.2):
 *  replaces the year's conversion notes, which were built from the pre-trim amount. */
export function convTrimmedNote(year: number, ageA: number, conv: number, preTrim: number, ceilForConv: number, baseOrdIncome: number): YearDecision {
  return {
    year, ageA,
    code: 'conv-bracket-headroom',
    severity: 'info',
    binding: true,
    text: `Age ${ageA} — the bracket ceiling was the binding limit on this conversion. ` +
      `Withdrawals added to cover the year's final taxes used part of the room, so ${fmtUSD(conv)} was converted: ` +
      `with ${fmtUSD(baseOrdIncome)} of other ordinary income, that keeps taxable income at the ${fmtUSD(ceilForConv)} ceiling.`,
    amounts: { ceilForConv, baseOrdIncome, conv, preTrim },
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

/** A conversion mode sized it, short of both the ceiling and the pre-tax balance (a fixed annual amount). */
function convModeAmount(ctx: YearDecisionContext): YearDecision {
  const { ageA, year, conv } = ctx;
  return {
    year, ageA,
    code: 'conv-mode-amount',
    severity: 'info',
    binding: true,
    text: `Age ${ageA} — your conversion setting set this year's conversion to ${fmtUSD(conv)}.`,
    amounts: { conv },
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

/** Bracket-fill year whose required income alone passes the ceiling (docs/conversion-cap/design.md
 *  §6.4). Built after the top-up and trim, from the row's final income (projection.ts). */
export function convCapExceededNote(year: number, ageA: number, taxableOrd: number, ceilForConv: number): YearDecision {
  return {
    year, ageA,
    code: 'conv-cap-exceeded',
    severity: 'caution',
    binding: true,
    text: `Age ${ageA} — no Roth conversion was made. Spending, taxes and required income already put taxable income at ` +
      `${fmtUSD(taxableOrd)}, ${fmtUSD(taxableOrd - ceilForConv)} above your ${fmtUSD(ceilForConv)} bracket ceiling, so there was no room to convert.`,
    amounts: { taxableOrd, ceilForConv, excess: taxableOrd - ceilForConv },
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
      `The withdrawal funds spending: of the ${fmtUSD(gap)} spending gap, ` +
      `${fmtUSD(wdTax)} came from taxable and ${fmtUSD(wdRth)} from Roth, ` +
      `leaving ${fmtUSD(wdTrd)} to draw from pre-tax. ` +
      `The ${fmtUSD(conv)} conversion moves more pre-tax money to Roth on top of that ` +
      `(${fmtUSD(baseOrdIncome)} of other ordinary income, ${fmtUSD(ceilForConv)} ceiling). ` +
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
    amounts: {
      spillAmount: spill.amount, gap, wdTax, wdTrd, wdRth,
      ...(spillWindow ? { reqTax: spillWindow.pctTaxable, reqTrd: spillWindow.pctTraditional, reqRth: spillWindow.pctRoth } : {}),
      ...(spill.tradCap != null ? { tradCap: spill.tradCap } : {}),
    },
    spillKind: spill.kind,
  };
}

const ACCOUNT_NAMES = { tax: 'taxable', trd: 'pre-tax', rth: 'Roth' } as const;

/** "pre-tax ($129,494) and Roth ($32,373)". */
function drawnList(wdTax: number, wdTrd: number, wdRth: number): string {
  const parts = ([['tax', wdTax], ['trd', wdTrd], ['rth', wdRth]] as const)
    .filter(([, v]) => v > 0.5)
    .map(([k, v]) => `${ACCOUNT_NAMES[k]} (${fmtUSD(v)})`);
  if (parts.length === 0) return 'no account';
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

/** `wd-policy-spill` on an optimizer result. The window's shares are how the optimizer stores its
 *  schedule, not the user's instruction, and the optimizer scored the draws as they came out, so the
 *  note says what was drawn and why, with no window percentages and no "could not be honored".
 *  `key` names the accounts that came up short; a following year with the same key repeats nothing new. */
function optimizerSpillNote(n: YearDecision): { note: YearDecision | null; key: string } {
  const { gap = 0, wdTax = 0, wdTrd = 0, wdRth = 0, spillAmount = 0, reqTax, reqTrd, reqRth, tradCap } = n.amounts ?? {};
  const drew = drawnList(wdTax, wdTrd, wdRth);
  if (n.spillKind === 'balance-exhausted') {
    return {
      key: `exhausted:${n.ageA}`, // a real shortfall: noted every year
      note: { ...n, text: `Age ${n.ageA} — the accounts that can fund spending ran out: ${fmtUSD(spillAmount)} of the ` +
        `${fmtUSD(gap)} needed could not be withdrawn. Withdrawn: ${drew}.` },
    };
  }
  if (n.spillKind === 'trad-cap') {
    return {
      key: `cap:${n.ageA}`,
      note: { ...n, severity: 'info', text: `Age ${n.ageA} — the plan limits pre-tax withdrawals to ${fmtUSD(tradCap ?? wdTrd)} this year, ` +
        `so the rest of the ${fmtUSD(gap)} needed came from the other accounts: ${drew}.` },
    };
  }
  // A year before the optimizer's first window follows the default order: nothing to explain.
  if (n.spillKind === 'no-window') return { key: 'no-window', note: null };
  // An account the window leaned on that came up short ran low, or was empty when nothing came from it.
  const total = wdTax + wdTrd + wdRth;
  const short = reqTax == null ? [] : ([['tax', reqTax, wdTax], ['trd', reqTrd ?? 0, wdTrd], ['rth', reqRth ?? 0, wdRth]] as const)
    .filter(([, pct, v]) => pct * total > v + 1)
    .map(([k, , v]) => ({ name: ACCOUNT_NAMES[k], out: v < 1 }));
  const out = short.filter((a) => a.out).map((a) => a.name);
  const low = short.filter((a) => !a.out).map((a) => a.name);
  const why = [
    out.length ? `${out.join(' and ')} ${out.length > 1 ? 'were' : 'was'} empty` : '',
    low.length ? `${low.join(' and ')} ran low` : '',
  ].filter(Boolean).join(' and ');
  return {
    key: short.map((a) => `${a.name}:${a.out}`).join(','),
    note: { ...n, severity: 'info', binding: true,
      text: `Age ${n.ageA} — ${why ? `${why}, so ` : ''}the ${fmtUSD(gap)} needed came from ${drew}.` },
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
 *
 *  When the optimizer set the conversions, the projection's notes (written for the conversion modes:
 *  bracket ceiling, pre-tax cap) do not say why. With `ctx.attribution` (`attributeYears`), each year's
 *  conversion note is replaced by what was measured to set it; without it, the note states the amount and
 *  claims no reason.
 *
 *  An optimizer result's `wd-policy-spill` notes are rewritten too (`optimizerSpillNote`): its window
 *  shares are the optimizer's storage, not the user's split. */
export function attributeConversionNotes(
  notes: YearDecision[],
  source: 'optimizer' | 'manual' | undefined,
  ctx?: { plan: Plan; rows: ProjectionRow[]; attribution?: Map<number, YearAttribution> },
): YearDecision[] {
  if (!source) return notes;
  const owned = source === 'optimizer' && ctx != null && optimizerOwnsConversions(ctx.plan);
  let lastSpill: { ageA: number; key: string } | undefined;
  return notes.flatMap((n) => {
    if (source === 'optimizer' && n.code === 'wd-policy-spill') {
      const { note, key } = optimizerSpillNote(n);
      const repeat = lastSpill != null && lastSpill.key === key && n.ageA === lastSpill.ageA + 1;
      lastSpill = { ageA: n.ageA, key };
      return repeat || !note ? [] : [note];
    }
    return [attributeOne(n)];
  });

  function attributeOne(n: YearDecision): YearDecision {
    if (owned && CONVERSION_CODES.has(n.code)) {
      const i = ctx.rows.findIndex((r) => r.ageA === n.ageA);
      const a = ctx.attribution?.get(n.ageA);
      const conv = ctx.rows[i]?.rothConv ?? 0;
      const code: DecisionCode = conv > 1 ? 'conv-optimizer-policy' : 'conv-policy-zero';
      const text = a && i >= 0
        ? attributedNote(ctx.plan, ctx.rows, i, a)
        : conv > 1
          ? `Age ${n.ageA} — the optimizer set this year's conversion to ${fmtUSD(conv)} as part of its multi-year schedule.`
          : `Age ${n.ageA} — no Roth conversion was made. The optimizer chose zero for this year as part of its multi-year schedule.`;
      return { ...n, code, binding: true, text, amounts: { ...n.amounts, conv } };
    }
    if (n.code === 'conv-optimizer-policy') {
      const { conv, headroomNominal, unused } = n.amounts ?? {};
      const who = source === 'optimizer' ? 'the optimizer' : 'your schedule';
      return {
        ...n,
        text: `Age ${n.ageA} — ${who} set this year's conversion to ${fmtUSD(conv ?? 0)}, ` +
          `leaving ${fmtUSD(unused ?? 0)} of the ${fmtUSD(headroomNominal ?? 0)} available below the next bracket ceiling unused.` +
          (source === 'optimizer' ? '' : ` This is the amount your schedule asks for; the bracket ceiling does not size it.`),
      };
    }
    if (n.code === 'conv-policy-zero') {
      return {
        ...n,
        text: `Age ${n.ageA} — no Roth conversion was made. ` + (source === 'optimizer'
          ? `The optimizer chose zero for this year as part of its multi-year schedule.`
          : `Your schedule sets the conversion amount to zero for this year.`),
      };
    }
    if (owned && n.code === 'conv-with-trad-wd') {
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
    if (owned && n.code === 'conv-during-rmd') {
      const { rmdTaxable = 0, conv = 0 } = n.amounts ?? {};
      return {
        ...n,
        text: `Age ${n.ageA} — the ${fmtUSD(rmdTaxable)} RMD is mandatory income that comes first; the optimizer's ${fmtUSD(conv)} conversion sits on top of it. ` +
          `The RMD is spending money, not a withdrawal, so it offsets spending rather than appearing in the withdrawal columns.`,
      };
    }
    return n;
  }
}

const CONVERSION_CODES = new Set<DecisionCode>(['conv-bracket-headroom', 'conv-trad-cap', 'conv-optimizer-policy', 'conv-mode-amount', 'conv-policy-zero', 'conv-cap-exceeded']);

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
    // No headroom is not a hit: with $0 of room any conversion would otherwise read as "the full available headroom".
    const hitHeadroom = ctx.headroomNominal > EPS && ctx.conv >= ctx.headroomNominal - EPS;
    const hitTradCap  = !hitHeadroom && ctx.conv >= ctx.maxConv - EPS;
    const bindingConv = hitHeadroom
      ? convBracketHeadroom(ctx)
      : hitTradCap
        ? convTradCap(ctx)
        : ctx.convOptimizerSet
          ? convOptimizerPolicy(ctx)
          : convModeAmount(ctx);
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

// ---------------------------------------------------------------------------
// Display tidy (Why column, rationale modal)
// ---------------------------------------------------------------------------

/** Callouts that explain a pattern rather than a year's number: shown once per run of years. */
const ONCE_PER_RUN = new Set<DecisionCode>(['conv-with-trad-wd', 'conv-during-rmd']);
const SEVERITY_RANK: Record<YearDecision['severity'], number> = { warning: 0, caution: 1, info: 2 };

/** The notes as the Why column shows them. A pattern callout (ONCE_PER_RUN) appears in the first
 *  year of each run of consecutive years and says where the run ends; within a year, warnings and
 *  cautions come first, then binding notes, so a truncated cell shows the one that matters. */
export function tidyYearNotes(notes: YearDecision[]): YearDecision[] {
  const kept: YearDecision[] = [];
  /** Per pattern code: index in `kept` of the current run's first note, and the run's last age. */
  const run = new Map<DecisionCode, { at: number; end: number }>();
  for (const n of notes) {
    const r = ONCE_PER_RUN.has(n.code) ? run.get(n.code) : undefined;
    if (r && n.ageA === r.end + 1) { r.end = n.ageA; continue; }
    if (r) close(r);
    if (ONCE_PER_RUN.has(n.code)) run.set(n.code, { at: kept.length, end: n.ageA });
    kept.push(n);
  }
  for (const r of run.values()) close(r);
  function close({ at, end }: { at: number; end: number }) {
    if (end > kept[at].ageA) kept[at] = { ...kept[at], text: `${kept[at].text} The same applies through age ${end}.` };
  }
  // Stable within a year; years keep their order.
  const order = new Map(kept.map((n, i) => [n, i]));
  return [...kept].sort((a, b) => a.year - b.year
    || SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]
    || Number(b.binding) - Number(a.binding)
    || order.get(a)! - order.get(b)!);
}
