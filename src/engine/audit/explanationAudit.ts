// Explanation audit: does each explanation name the driver the optimizer actually priced?
//
// For a shipped result, every year is measured by probing ±PROBE today's $ of Roth conversion through
// the engine (`conversionOverrides`) and splitting the cost change into federal bracket, the rest of
// federal (taxable Social Security, gains pushed out of the 0% band, senior-bonus phase-out), state,
// NIIT, ACA premium and the IRMAA that MAGI sets two years later. A year "binds" when the next dollar
// costs clearly more than the last one saved (a kink); the component with the largest jump is the
// threshold that sized the conversion. The year notes, rationale and insights the app would show are
// then read for the driver they claim and compared. Post-hoc only: no optimizer runs.
import type { Plan } from '../../schemas/plan';
import type { BlendWindow } from '../blendPolicy';
import type { OptimizeResult } from '../optimizer';
import type { UserGoal } from '../recommender';
import { runProjection, type ProjectionResult, type ProjectionRow } from '../projection';
import { applyResultToPlan } from '../applyOptimizerResult';
import { attributeConversionNotes, type YearDecision } from '../explain/yearDecisions';
import { explainPolicy } from '../explain/optimizerRationale';
import { generateInsights } from '../explain';
import { optimizerOwnsConversions } from '../explain/acaContext';
import { attributeYears, BALANCE_PHRASE, DRIVER_PHRASE, INTERIOR_PHRASE, type Driver, type Measured, type YearAttribution } from '../explain/attribution';

export { DRIVERS, type Driver, type Measured } from '../explain/attribution';

/** What the explanation claims sized it. */
export type Claimed =
  | { kind: 'driver'; driver: Driver | 'balance' }
  | { kind: 'interior' }                      // "no tax threshold sits at this amount"
  | { kind: 'zero-bracket' }                  // a zero year whose stated cost is the bracket alone
  | { kind: 'no-lever' }                      // "nothing is left in pre-tax accounts"
  | { kind: 'generic' }                       // "part of its multi-year schedule": no reason claimed
  | { kind: 'mode' }                          // a conversion mode or the user's schedule sized it (true by construction)
  | { kind: 'none' };

export type Verdict = 'ok' | 'wrong-driver' | 'overclaim' | 'missed' | 'unverified-generic';

export interface YearAudit extends YearAttribution {
  claimed: Claimed;
  verdict: Verdict;
  note: string;                 // the binding conversion note's text, for the report
}

export interface RunAudit {
  runId: string;
  engine: string;
  goal: UserGoal;
  tags: string[];
  owned: boolean;
  /** Rebuilt result vs the stored record: largest per-year gap before the final year (today's $), end-value gap. */
  fidelity: { maxYearGap: number; endGap: number; endValue: number };
  years: YearAudit[];
  /** Run-level statements contradicted by the plan's own facts. */
  textIssues: string[];
}

// ─── Rebuilding a stored result ──────────────────────────────────────────────

export interface StoredYear { age: number; wdTax: number; wdTrd: number; wdRth: number; conv: number }
export interface StoredRun {
  runId: string; engine: string; goal: UserGoal; tags: string[];
  spend: number | null; age: number | null; endValue: number; conversionsDisabled: boolean;
  years: StoredYear[];
  /** The shipped windows, when the record has them: the rebuild is then exact, not fitted. */
  policy?: BlendWindow[];
  baselinePolicy?: BlendWindow[];
}

const fakeResult = (goal: UserGoal, windows: BlendWindow[], run: StoredRun): OptimizeResult => ({
  goal,
  policy: { windows, source: 'optimizer', goal },
  ...(run.baselinePolicy ? { conversionBaselinePolicy: { windows: run.baselinePolicy, source: 'optimizer' } } : {}),
  ...(run.spend != null ? { recommendedAnnualSpend: run.spend } : {}),
  ...(run.age != null ? { solvedRetirementAge: run.age } : {}),
  ...(run.conversionsDisabled ? { conversionsDisabled: true } : {}),
}) as unknown as OptimizeResult;

/** The plan as the app would show the stored result: one window per year with the stored conversion
 *  (when the optimizer owns conversions) and a split refitted until the projection's draws match the
 *  stored ones (the stored taxable draw includes the tax pulled from brokerage, so shares alone miss). */
export function rebuild(plan: Plan, run: StoredRun): { applied: Plan; proj: ProjectionResult; fidelity: RunAudit['fidelity'] } {
  const ys = run.years;
  if (run.policy) {
    const applied = applyResultToPlan(plan, fakeResult(run.goal, run.policy, run));
    const proj = runProjection(applied);
    return { applied, proj, fidelity: fidelityOf(proj, run) };
  }
  const owns = plan.conversion.optimize ?? true;
  const share = ys.map((y) => [y.wdTax, y.wdTrd, y.wdRth].map((v) => Math.max(v, 0) + 1));
  const build = () => {
    const windows: BlendWindow[] = ys.map((y, i) => {
      const s = share[i], t = s[0] + s[1] + s[2];
      return {
        fromAge: y.age, toAge: i === ys.length - 1 ? y.age + 10 : y.age,
        pctTaxable: s[0] / t, pctTraditional: s[1] / t, pctRoth: 1 - s[0] / t - s[1] / t,
        ...(owns && !run.conversionsDisabled ? { convAmt: y.conv } : {}),
      };
    });
    const applied = applyResultToPlan(plan, fakeResult(run.goal, windows, run));
    return { applied, proj: runProjection(applied) };
  };
  let cur = build();
  for (let it = 0; it < 8; it++) {
    const byAge = new Map(cur.proj.rows.map((r) => [r.ageA, r]));
    let moved = false;
    ys.forEach((y, i) => {
      const r = byAge.get(y.age);
      if (!r) return;
      const got = [r.wdTax, r.wdTrd, r.wdRth].map((v) => v / r.inflationFactor);
      [y.wdTax, y.wdTrd, y.wdRth].forEach((want, k) => {
        if (Math.abs(got[k] - want) > 1) { share[i][k] = Math.max(1e-6, share[i][k] * (Math.max(want, 0) + 1) / (got[k] + 1)); moved = true; }
      });
    });
    if (!moved) break;
    cur = build();
  }
  return { ...cur, fidelity: fidelityOf(cur.proj, run) };
}

/** How closely a projection reproduces the stored schedule: largest per-year gap before the final year
 *  (today's $; the final year carries end-of-plan sweeps) and the end-value gap. */
function fidelityOf(proj: ProjectionResult, run: StoredRun): RunAudit['fidelity'] {
  const byAge = new Map(proj.rows.map((r) => [r.ageA, r]));
  let maxYearGap = 0;
  for (const y of run.years.slice(0, -1)) {
    const r = byAge.get(y.age);
    if (!r) { maxYearGap = Infinity; continue; }
    const f = r.inflationFactor;
    maxYearGap = Math.max(maxYearGap, Math.abs(r.wdTax / f - y.wdTax), Math.abs(r.wdTrd / f - y.wdTrd), Math.abs(r.wdRth / f - y.wdRth), Math.abs(r.rothConv / f - y.conv));
  }
  return { maxYearGap, endGap: Math.abs(proj.endTaxAdjustedReal - run.endValue), endValue: run.endValue };
}

// ─── Claims ──────────────────────────────────────────────────────────────────

const CONV_CODES = new Set(['conv-bracket-headroom', 'conv-trad-cap', 'conv-optimizer-policy', 'conv-mode-amount', 'conv-policy-zero', 'conv-cap-exceeded']);
/** Read order: the first phrase found names the claim (distinct phrases per driver, attribution.ts). */
const PHRASE_ORDER: Driver[] = ['irmaa', 'aca', 'ss', 'ltcg', 'bonus', 'niit', 'state', 'bracket'];

/** The driver a year's conversion note claims, read from the text the app shows. */
export function claimOf(n: YearDecision | undefined, owned: boolean): Claimed {
  if (!owned) return { kind: 'mode' };
  if (!n) return { kind: 'none' };
  const t = n.text;
  if (t.includes(INTERIOR_PHRASE)) return { kind: 'interior' };
  if (t.includes(BALANCE_PHRASE) || n.code === 'conv-trad-cap') return { kind: 'driver', driver: 'balance' };
  if (/nothing is left in pre-tax accounts/.test(t)) return { kind: 'no-lever' };
  for (const d of PHRASE_ORDER) if (t.includes(DRIVER_PHRASE[d])) return { kind: 'driver', driver: d };
  if (n.code === 'conv-bracket-headroom') return { kind: 'driver', driver: 'bracket' };
  if (/Converting here would cost about/.test(t)) return { kind: 'zero-bracket' };
  return { kind: 'generic' };
}

export function verdictOf(m: Measured, c: Claimed): Verdict {
  if (c.kind === 'mode') return 'ok';
  if (c.kind === 'generic' || c.kind === 'none') {
    const specific = m.kind === 'binding' || m.kind === 'balance' || (m.kind === 'zero-cost' && m.driver != null);
    return specific ? 'missed' : m.kind === 'no-lever' ? 'ok' : 'unverified-generic';
  }
  switch (m.kind) {
    case 'binding':
      return c.kind === 'driver' && c.driver === m.driver ? 'ok' : 'wrong-driver';
    case 'balance':
      return c.kind === 'driver' && c.driver === 'balance' ? 'ok' : 'wrong-driver';
    case 'interior':
      return c.kind === 'interior' ? 'ok' : 'overclaim';
    case 'zero-cost':
      if (c.kind === 'driver') return c.driver === m.driver ? 'ok' : 'wrong-driver';
      if (c.kind === 'zero-bracket') return m.driver == null ? 'ok' : 'missed';
      return 'wrong-driver';
    case 'no-lever':
      return c.kind === 'no-lever' ? 'ok' : 'overclaim';
  }
}

// ─── Run-level text ──────────────────────────────────────────────────────────

/** Statements in the rationale and insights that the plan's own rows contradict. */
export function textIssues(applied: Plan, result: OptimizeResult, proj: ProjectionResult): string[] {
  const rows = proj.rows;
  const rat = explainPolicy(applied, { ...result, projection: proj });
  const insights = generateInsights(applied, proj);
  const texts = [rat.headline, ...rat.sections.flatMap((s) => s.items), ...insights.map((x) => `${x.title}: ${x.body}`)];
  const all = texts.join('\n');
  const out: string[] = [];
  const any = (p: (r: ProjectionRow) => boolean) => rows.some(p);
  // "<issue> — <the sentence that says it>": the summary groups by issue, the JSON keeps the quote.
  const flag = (issue: string, re: RegExp) => {
    const t = texts.find((x) => re.test(x));
    if (t) out.push(`${issue} — ${t.slice(0, 240)}`);
  };
  // Positive claims only: "not enough future RMD pressure" or "below the first IRMAA threshold" are fine.
  if (!any((r) => r.totalSS > 0)) flag('names Social Security; plan pays none', /stacking on Social Security|Social Security becoming taxable|to Social Security at \d+/);
  if (!any((r) => r.rmd > 0)) flag('names RMDs; plan has none', /continue into RMD years/);
  // "Without conversions, RMDs would peak … and IRMAA tiers" is about the plan with every conversion zeroed.
  const noConv = runProjection({ ...applied, customPolicy: applied.customPolicy && { ...applied.customPolicy, windows: applied.customPolicy.windows.map((w) => ({ ...w, convAmt: 0 })) } }).rows;
  if (!noConv.some((r) => r.rmd > 0)) flag('says RMDs would peak without conversions; none without', /RMDs would peak/);
  if (!noConv.some((r) => r.irmaa > 0)) flag('says RMDs would push MAGI into IRMAA tiers; none without conversions', /into higher brackets and IRMAA tiers/);
  if (optimizerOwnsConversions(applied)) flag('advises earlier conversions the optimizer owns', /Pre-\d+ Roth conversions can spread/);
  const window = all.match(/low-income window from retirement \(age (\d+)\) to Social Security at (\d+)/);
  if (window && !any((r) => r.rothConv > 1 && r.ageA >= +window[1] && r.ageA < +window[2])) flag('cites a low-income conversion window with no conversions in it', /low-income window/);
  const filing = all.match(/Filing switches to Single at your age (\d+).*converting before then/);
  if (filing && !any((r) => r.rothConv > 1 && r.ageA < +filing[1])) flag('says convert before the filing switch; nothing converts before it', /Filing switches to Single/);
  const num = (m: RegExpMatchArray | null) => (m ? Number(m[1].replace(/,/g, '')) : null);
  const fedOutcome = num(all.match(/· \$([\d,]+) lifetime federal tax/));
  const fedInsight = num(all.match(/Federal tax across the plan is \$([\d,]+)/));
  if (fedOutcome != null && fedInsight != null && Math.abs(fedOutcome - fedInsight) > Math.max(5, fedInsight * 0.001)) {
    out.push(`two lifetime federal tax figures — outcome $${fedOutcome.toLocaleString()} vs insight $${fedInsight.toLocaleString()}`);
  }
  return out;
}

// ─── One run ─────────────────────────────────────────────────────────────────

export function auditRun(plan: Plan, run: StoredRun): RunAudit {
  const owned = (plan.conversion.optimize ?? true) && !run.conversionsDisabled;
  const { applied, fidelity } = rebuild(plan, run);
  const proj = runProjection(applied, { explain: true });
  const attribution = attributeYears(applied);
  // The notes exactly as the app builds them (useYearNotes): attribution only where the optimizer owns conversions.
  const notes = attributeConversionNotes(proj.decisionNotes, applied.customPolicy?.source, { plan: applied, rows: proj.rows, attribution });
  const result = { ...fakeResult(run.goal, applied.customPolicy!.windows, run), projection: proj };
  const years: YearAudit[] = [];
  for (const a of attribution.values()) {
    const n = notes.find((x) => x.ageA === a.age && CONV_CODES.has(x.code));
    const claimed = claimOf(n, owned);
    years.push({ ...a, claimed, verdict: verdictOf(a.measured, claimed), note: n?.text ?? '' });
  }
  return { runId: run.runId, engine: run.engine, goal: run.goal, tags: run.tags, owned, fidelity, years, textIssues: textIssues(applied, result, proj) };
}
