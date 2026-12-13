import type { Plan } from '../../schemas/plan';
import type { OptimizeResult } from '../optimizer';
import { solvedOutcome, type DecisionTrace } from './decisionTrace';
import { runProjection, type ProjectionRow } from '../projection';
import { fmtUSD } from '../../lib/format';
import { rmdStartAgeForDob } from '../rmd';
import { rmdCashOf } from '../qcd';
import { generateInsights, insightsForSurface } from './index';
import { resolveStrategy } from '../strategy/resultSettings';
import { ssStartAge } from '../socialSecurity';
import { earlyLockAge } from '../earlyWithdrawal';
import { ageRuns } from '../earlyWithdrawalWarnings';
import { acaCostOfConversion, acaEdge, acaEdgeLabel, acaYear, optimizerOwnsConversions } from './acaContext';

export interface RationaleSection {
  kind: 'decision' | 'timing' | 'outcome' | 'insights';
  items: string[];
}

export interface PolicyRationale {
  /** One-liner: conversion decision + runner-up beat (if trace supplied). */
  headline: string;
  /** Supporting sections; empty sections are omitted. */
  sections: RationaleSection[];
}

/** Builds a structured rationale explaining the optimizer's policy choice.
 *  Template-driven, not LLM-generated — every sentence is anchored to a specific
 *  number in the plan or projection so it can be verified.
 *
 *  Pass `trace` (from `buildDecisionTrace`) so the headline can cite the runner-up
 *  and the conv-off counterfactual reuses the badge's baseline rather than re-deriving it.
 *  `trace` is optional: the function degrades gracefully without it. */
export function explainPolicy(livePlan: Plan, result: OptimizeResult, trace?: DecisionTrace): PolicyRationale {
  const plan = resolveStrategy(livePlan);
  const rows = result.projection.rows;

  // Conversion benefit: prefer the trace's conv-off counterfactual (same source as the
  // Dashboard badge) to avoid a fourth independent baseline construction.
  // Fall back to a local run when no trace is available (e.g. pre-modal render).
  let convBenefit: number;
  const convOffCf = trace?.counterfactuals.find((c) => c.id === 'conv-off');
  if (convOffCf?.applicable) {
    // delta = cfScore − chosenScore; −delta = chosen − noConv = benefit of conversions
    convBenefit = -convOffCf.delta;
  } else {
    const noConvPlan: Plan = result.conversionBaselinePolicy
      ? { ...plan, customPolicy: result.conversionBaselinePolicy, conversion: { ...plan.conversion, mode: 'off' } }
      : { ...plan, customPolicy: undefined, conversion: { ...plan.conversion, mode: 'off' } };
    const noConvProj = runProjection(noConvPlan);
    convBenefit = result.projection.endTaxAdjustedReal - noConvProj.endTaxAdjustedReal;
  }

  // ── 1. Conversion decision section ──────────────────────────────────────────
  const decisionItems: string[] = [];
  const convWindows = result.policy.windows.filter((w) => (w.convAmt ?? 0) > 0);
  // What the projection converted (the figure the settings panel shows), and the ages it happened.
  const totalConverted = result.projection.lifetimeConversionReal;
  const convAges = rows.filter((r) => r.rothConv > 1).map((r) => r.ageA);

  if (convWindows.length === 0) {
    const reasons: string[] = [];
    const tradTotal = plan.portfolio.personA.traditional + (plan.portfolio.personB?.traditional ?? 0);
    const totalStart = tradTotal +
      plan.portfolio.personA.taxable + (plan.portfolio.personB?.taxable ?? 0) +
      plan.portfolio.personA.roth + (plan.portfolio.personB?.roth ?? 0);
    const tradShare = totalStart > 0 ? tradTotal / totalStart : 0;
    if (tradShare < 0.30) {
      reasons.push(`only ${Math.round(tradShare * 100)}% of assets are in pre-tax accounts — not enough future RMD pressure to justify conversions`);
    }
    const peakRmdReal = Math.max(0, ...rows.map((r) => rmdCashOf(r) / r.inflationFactor));
    if (peakRmdReal < 30_000) {
      reasons.push(`projected RMDs stay below ${fmtUSD(peakRmdReal)} — no meaningful bracket-push from required distributions`);
    }
    const largePension = (plan.incomeStreams ?? []).some(
      (s) => s.type === 'Pension' && s.annualAmount >= 40_000
    );
    if (largePension) {
      reasons.push('pension income already fills the lower brackets throughout retirement');
    }
    const reasonText = reasons.length > 0
      ? ` — ${reasons.join('; ')}`
      : '. Your tax-deferred balance or low-bracket window is small enough that conversions don\'t improve the goal';
    decisionItems.push(`The optimizer recommends no Roth conversions${reasonText}.`);
  } else {
    const lastConvAge  = convAges[convAges.length - 1] ?? convWindows[convWindows.length - 1].toAge;
    const stopAge = lastConvAge + 1;
    const rmdAge  = rmdStartAgeForDob(plan.personA.dob);
    let stopEvent = '';
    if (stopAge === rmdAge) {
      stopEvent = `, stopping just before RMDs begin at ${rmdAge}`;
    } else if (stopAge === 63) {
      stopEvent = ', stopping before the 2-year IRMAA lookback window opens at 63';
    } else if (stopAge === ssStartAge(plan, 'A')) {
      stopEvent = `, stopping before Social Security begins at ${stopAge}`;
    } else if (stopAge === plan.personA.planThroughAge) {
      stopEvent = ', running through end of plan';
    }
    const benefitText = convBenefit > 1_000
      ? ` — adding ${fmtUSD(convBenefit)} vs no conversions`
      : '';
    decisionItems.push(
      `The plan converts roughly ${fmtUSD(totalConverted)} total (today's $), ${ageRuns(convAges)}${stopEvent}${benefitText}.`
    );
  }

  // ── 2. Timing drivers section ────────────────────────────────────────────────
  const timingItems: string[] = [];
  const drivers: string[] = [];

  if (plan.personB) {
    for (let i = 1; i < rows.length; i++) {
      if (rows[i - 1].filingStatus === 'MFJ' && rows[i].filingStatus === 'Single') {
        const filingChangeAge = rows[i].ageA;
        const rateBefore = Math.round(rows[i - 1].effRate * 100);
        const rateAfter  = Math.round(rows[i].effRate * 100);
        // Only a reason for this plan's timing when it converts before the switch.
        if (rateAfter > rateBefore && rows.some((r) => r.rothConv > 1 && r.ageA < filingChangeAge)) {
          drivers.push(
            `Filing switches to Single at your age ${filingChangeAge} — effective rate rises from ${rateBefore}% to ${rateAfter}%; converting before then avoids the bracket compression`
          );
        }
        break;
      }
    }
  }

  const rmdAge  = rmdStartAgeForDob(plan.personA.dob);
  // "Without conversions" is measured: the same policy with every conversion zeroed. IRMAA is named only
  // when that projection pays it.
  if (convAges.length > 0) {
    const noConv = runProjection({ ...plan, customPolicy: plan.customPolicy && { ...plan.customPolicy, windows: plan.customPolicy.windows.map((w) => ({ ...w, convAmt: 0 })) } }).rows;
    const peakNoConv = Math.max(0, ...noConv.map((r) => rmdCashOf(r) / r.inflationFactor));
    if (peakNoConv > 50_000) {
      const irmaa = noConv.some((r) => r.irmaa > 0);
      drivers.push(
        `without conversions, RMDs would peak above ${fmtUSD(peakNoConv)} (today's $) after age ${rmdAge}, pushing MAGI into higher brackets${irmaa ? ' and IRMAA tiers' : ''}`
      );
    }
  }

  const tradTotal = plan.portfolio.personA.traditional + (plan.portfolio.personB?.traditional ?? 0);
  const totalStart = tradTotal +
    plan.portfolio.personA.taxable + (plan.portfolio.personB?.taxable ?? 0) +
    plan.portfolio.personA.roth + (plan.portfolio.personB?.roth ?? 0);
  if (tradTotal > 0 && totalStart > 0 && tradTotal / totalStart > 0.4) {
    drivers.push(
      `${Math.round((tradTotal / totalStart) * 100)}% of assets (${fmtUSD(tradTotal)}) sit in pre-tax accounts, creating a large future tax liability`
    );
  }

  // Only a real window: Social Security is paid, and the plan converts inside the gap before it starts.
  const ssStartA = ssStartAge(plan, 'A')!;
  const ssPaid = rows.some((r) => r.totalSS > 0);
  const convInGap = rows.some((r) => r.rothConv > 1 && r.ageA >= plan.personA.retirementAge && r.ageA < ssStartA);
  if (ssPaid && convInGap && ssStartA >= 65 && plan.personA.retirementAge < ssStartA - 2) {
    drivers.push(
      `there's a low-income window from retirement (age ${plan.personA.retirementAge}) to Social Security at ${ssStartA} — ideal for filling lower brackets cheaply`
    );
  }

  if (drivers.length > 0) {
    const joined = drivers.length === 1
      ? drivers[0]
      : drivers.slice(0, -1).join('; ') + '; and ' + drivers[drivers.length - 1];
    timingItems.push(`Why this timing: ${joined}.`);
  }
  timingItems.push(...acaTimingItems(plan, rows, convBenefit));

  // Pre-59½ rule (P7.0, F10): years the optimizer kept pre-tax money untouched, or the penalty it chose to pay.
  const lockAge = earlyLockAge(plan);
  const spendYears = (pred: (r: (typeof rows)[number]) => boolean) => rows.filter((r) => r.netSpend > 0 && pred(r)).map((r) => r.ageA);
  if (lockAge != null) {
    const locked = spendYears((r) => r.ageA < lockAge && r.earlyWdPreTax <= 1);
    if (locked.length > 0) {
      timingItems.push(`No pre-tax withdrawals before 59½ ${ageRuns(locked)}: spending in those years comes from brokerage and Roth so the plan pays no 10% early-withdrawal penalty. To let the optimizer weigh early withdrawals, check "Allow withdrawals before 59½".`);
    }
  } else {
    const paid = rows.reduce((s, r) => s + r.earlyWdPenalty / r.inflationFactor, 0);
    if (paid > 1) {
      timingItems.push(`Early withdrawals ${ageRuns(spendYears((r) => r.earlyWdPenalty > 0))}: the optimizer pays about ${fmtUSD(paid)} (today's $) of 10% penalty because the plan comes out ahead.`);
    }
  }

  // ── 3. Outcome section ───────────────────────────────────────────────────────
  const outcomeItems: string[] = [];
  const endStr = fmtUSD(result.projection.endTotalReal);
  // Same figure as the lifetime-tax insight: federal tax plus the HSA and early-withdrawal penalties.
  const taxStr = fmtUSD(rows.reduce((s, r) => s + (r.fedTax + r.hsaPenalty + r.earlyWdPenalty) / r.inflationFactor, 0));
  const fundedStr = result.projection.ranOut
    ? 'Note: plan still depletes — consider reducing spending or extending retirement age.'
    : `Plan funds through age ${plan.personA.planThroughAge}.`;
  outcomeItems.push(`Result: ${endStr} end balance (today's $) · ${taxStr} lifetime federal tax. ${fundedStr}`);

  if ((result.legacyTargetTaxAdjReal ?? 0) > 0) {
    const tgt = result.legacyTargetTaxAdjReal!;
    const achieved = result.achievedLegacyTaxAdjReal ?? result.projection.endTaxAdjustedReal;
    const met = achieved >= tgt;
    outcomeItems.push(
      met
        ? `Legacy target ${fmtUSD(tgt)} after tax: met (achieved ${fmtUSD(achieved)}).`
        : `Legacy target ${fmtUSD(tgt)} after tax: not met — best achievable is ${fmtUSD(achieved)}.`
    );
  }

  // ── 4. Insights section ──────────────────────────────────────────────────────
  const insightItems: string[] = [];
  const ruleInsights = insightsForSurface(generateInsights(plan, result.projection), 'strategy');
  for (const ins of ruleInsights.slice(0, 2)) {
    insightItems.push(`${ins.title}: ${ins.body}`);
  }

  // ── 5. Counter-intuitive pattern callouts ───────────────────────────────────
  // These answer the questions users most often ask when they see unexpected output.
  const convWithTradWdYears = rows.filter((r) => r.rothConv > 100 && r.wdTrd > 100);
  if (convWithTradWdYears.length > 0) {
    const age = convWithTradWdYears[0].ageA;
    insightItems.push(
      `Conversions and pre-tax withdrawals in the same year (e.g. age ${age}): these are not in conflict. ` +
      (optimizerOwnsConversions(plan)
        ? 'The optimizer sets both together: the withdrawal funds spending, the conversion moves more pre-tax money to Roth. '
        : 'The withdrawal funds spending; the conversion comes on top of it (bracket-fill converts the room the withdrawal leaves below the ceiling). ') +
      `Converting more would not reduce the withdrawal — it would increase it, because conversion tax is part of the same spending gap.`
    );
  }

  const convDuringRmdYears = rows.filter((r) => r.rothConv > 100 && rmdCashOf(r) > 100);
  if (convDuringRmdYears.length > 0) {
    const age = convDuringRmdYears[0].ageA;
    insightItems.push(optimizerOwnsConversions(plan)
      ? `Conversions continue into RMD years (starting age ${age}). The RMD is mandatory income that comes first; the optimizer's conversion sits on top of it, priced at what each further dollar costs that year.`
      : `Conversions continue into RMD years (starting age ${age}). The RMD is mandatory ordinary income that consumes bracket space before any conversion is sized — the conversion fills only the headroom that remains above the RMD. Even partial bracket use beats letting the pre-tax balance compound untouched.`);
  }

  if (totalConverted > 200_000 && plan.assumptions.taxAdjOrdRate >= 0.20) {
    insightItems.push(
      `High conversion volume is partly driven by the ${Math.round(plan.assumptions.taxAdjOrdRate * 100)}% terminal effective rate you assumed. Paying ordinary income tax now is worth it when the objective haircuts any remaining pre-tax balance at that rate — conversions are essentially a bet that paying now beats paying later.`
    );
  }

  // ── Assemble sections (drop empties) ────────────────────────────────────────
  const sections: RationaleSection[] = [];
  if (insightItems.length > 0) sections.push({ kind: 'insights', items: insightItems });
  if (decisionItems.length > 0) sections.push({ kind: 'decision', items: decisionItems });
  if (timingItems.length > 0)  sections.push({ kind: 'timing',   items: timingItems });
  if (outcomeItems.length > 0) sections.push({ kind: 'outcome',  items: outcomeItems });

  // ── Headline ─────────────────────────────────────────────────────────────────
  // Frames the co-optimization of withdrawal sequence + conversions, not conversions alone.
  let headline: string;
  if (convWindows.length === 0) {
    headline = 'The optimizer found no benefit to Roth conversions for this plan.';
    if (trace) {
      const runnerUp = trace.counterfactuals.find((c) => c.id === trace.runnerUpId && c.applicable);
      if (runnerUp?.runsOut) {
        headline += ` Every alternative runs out of money; the closest, "${runnerUp.label}", ${runnerUp.runsOut}.`;
      } else if (runnerUp && runnerUp.delta < 0) {
        headline += ` Best alternative was "${runnerUp.label}" — chosen plan ends ${fmtUSD(Math.abs(runnerUp.delta))} higher (tax-adjusted).`;
      }
    }
  } else {
    headline = `Optimizer co-optimized withdrawal sequence and Roth conversions: ${fmtUSD(totalConverted)} converted ${ageRuns(convAges)}`;
    if (trace) {
      const runnerUp = trace.counterfactuals.find((c) => c.id === trace.runnerUpId && c.applicable);
      if (runnerUp?.runsOut) {
        headline += `; every alternative runs out of money — the closest, "${runnerUp.label}", ${runnerUp.runsOut}`;
      } else if (runnerUp && runnerUp.delta < 0) {
        headline += `; beats "${runnerUp.label}" by ${fmtUSD(Math.abs(runnerUp.delta))}`;
      }
    } else if (convBenefit > 1_000) {
      headline += `; conversions add ${fmtUSD(convBenefit)} vs no conversions`;
    }
    headline += '.';
  }
  const outcome = solvedOutcome(plan, result.goal);
  if (outcome) headline = `${outcome} ${headline}`;

  return { headline, sections };
}

/** The ACA side of the schedule, from the same row facts the per-year notes use: the premium the
 *  conversions cost in ACA years, the threshold a conversion stopped at, the ACA years left without
 *  conversions and why, and the year conversions resume once nobody is on marketplace coverage. */
function acaTimingItems(plan: Plan, rows: ProjectionRow[], convBenefit: number): string[] {
  const items: string[] = [];
  const years = rows.map((r) => ({ r, y: acaYear(plan, r) })).filter((x) => x.y != null) as { r: ProjectionRow; y: NonNullable<ReturnType<typeof acaYear>> }[];
  if (years.length === 0) return items;

  const conv = years.filter((x) => x.r.rothConv > 1);
  const cost = conv.reduce((s, x) => s + acaCostOfConversion(plan, x.y, x.r) / x.r.inflationFactor, 0);
  if (conv.length > 0 && cost >= 100) {
    const edges = conv.map((x) => ({ age: x.r.ageA, f: x.r.inflationFactor, e: acaEdge(x.y) })).filter((x) => x.e != null);
    // The edge is in that year's dollars; the rest of this paragraph is today's $.
    const edgeText = edges.length > 0
      ? ` At ${edges[0].age} the conversion stops ${fmtUSD(edges[0].e!.gap / edges[0].f)} below ${acaEdgeLabel(edges[0].e!.kind, edges[0].e!.limit / edges[0].f)} (today's $).`
      : '';
    const worth = convBenefit > 1_000 ? ` because the conversions add ${fmtUSD(convBenefit)} overall` : '';
    items.push(`ACA premiums: converting ${ageRuns(conv.map((x) => x.r.ageA))} raises ACA premiums by about ${fmtUSD(cost)} (today's $) — ` +
      `the optimizer pays that${worth}.${edgeText}`);
  }

  const paused = years.filter((x) => x.r.rothConv <= 1);
  if (paused.length > 0 && rows.some((r) => r.rothConv > 1)) {
    const medicaid = paused.filter((x) => x.y.zone === 'medicaid').map((x) => x.r.ageA);
    const subsidized = paused.filter((x) => x.y.zone === 'subsidized').map((x) => x.r.ageA);
    if (medicaid.length > 0) {
      items.push(`No conversions ${ageRuns(medicaid)} while the household is on ACA coverage: income stays in the Medicaid range (under 133% FPL), so the premium is $0, and converting would start paying one.`);
    }
    if (subsidized.length > 0) {
      items.push(`No conversions ${ageRuns(subsidized)} while the household is on ACA coverage: each converted dollar would also cost ACA premium on top of tax.`);
    }
    const lastAca = years[years.length - 1].r.ageA;
    const resume = rows.find((r) => r.ageA > lastAca && r.rothConv > 1);
    if (resume && resume.ageA === lastAca + 1 && medicaid.length + subsidized.length > 0) {
      items.push(`Conversions resume at ${resume.ageA}, the first year nobody in the household is on ACA coverage.`);
    }
  }
  return items;
}
