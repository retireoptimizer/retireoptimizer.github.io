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

/** Probe size, today's $. */
export const PROBE = 1_000;
/** A next-dollar cost this much above the last-dollar saving (per $) is a kink: something binds. */
export const KINK = 0.03;
/** A non-bracket cost this large (per $) on the next converted dollar is a driver of a zero year. */
export const DOMINANT = 0.03;

export type Driver = 'bracket' | 'ss' | 'ltcg' | 'bonus' | 'state' | 'niit' | 'aca' | 'irmaa';
export const DRIVERS: Driver[] = ['bracket', 'ss', 'ltcg', 'bonus', 'state', 'niit', 'aca', 'irmaa'];
type Costs = Record<Driver, number>;

/** What the measurement says sized this year's conversion. */
export type Measured =
  | { kind: 'binding'; driver: Driver; kink: number }
  | { kind: 'balance' }                       // the pre-tax balance ran out
  | { kind: 'interior' }                      // no threshold: a cross-year trade-off
  | { kind: 'zero-cost'; driver: Driver | null } // nothing converted: the largest non-bracket cost of converting (null = bracket only)
  | { kind: 'no-lever' };                     // nothing converted and nothing left to convert

/** What the explanation claims sized it. */
export type Claimed =
  | { kind: 'driver'; driver: Driver | 'balance' }
  | { kind: 'generic' }                       // "multi-year model … RMD pressure, IRMAA tiers, …" / "part of its schedule"
  | { kind: 'mode' }                          // a conversion mode or the user's schedule sized it (true by construction)
  | { kind: 'none' };

export type Verdict = 'ok' | 'wrong-driver' | 'overclaim' | 'missed' | 'unverified-generic';

export interface YearAudit {
  age: number;
  conv: number;                 // today's $
  up: Costs; down: Costs | null;
  measured: Measured;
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
}

const fakeResult = (goal: UserGoal, windows: BlendWindow[], run: StoredRun): OptimizeResult => ({
  goal,
  policy: { windows, source: 'optimizer', goal },
  ...(run.spend != null ? { recommendedAnnualSpend: run.spend } : {}),
  ...(run.age != null ? { solvedRetirementAge: run.age } : {}),
  ...(run.conversionsDisabled ? { conversionsDisabled: true } : {}),
}) as unknown as OptimizeResult;

/** The plan as the app would show the stored result: one window per year with the stored conversion
 *  (when the optimizer owns conversions) and a split refitted until the projection's draws match the
 *  stored ones (the stored taxable draw includes the tax pulled from brokerage, so shares alone miss). */
export function rebuild(plan: Plan, run: StoredRun): { applied: Plan; proj: ProjectionResult; fidelity: RunAudit['fidelity'] } {
  const owns = plan.conversion.optimize ?? true;
  const ys = run.years;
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
  const byAge = new Map(cur.proj.rows.map((r) => [r.ageA, r]));
  let maxYearGap = 0;
  for (const y of ys.slice(0, -1)) {
    const r = byAge.get(y.age);
    if (!r) { maxYearGap = Infinity; continue; }
    const f = r.inflationFactor;
    maxYearGap = Math.max(maxYearGap, Math.abs(r.wdTax / f - y.wdTax), Math.abs(r.wdTrd / f - y.wdTrd), Math.abs(r.wdRth / f - y.wdRth), Math.abs(r.rothConv / f - y.conv));
  }
  return { ...cur, fidelity: { maxYearGap, endGap: Math.abs(cur.proj.endTaxAdjustedReal - run.endValue), endValue: run.endValue } };
}

// ─── Measurement ─────────────────────────────────────────────────────────────

const zero = (): Costs => ({ bracket: 0, ss: 0, ltcg: 0, bonus: 0, state: 0, niit: 0, aca: 0, irmaa: 0 });

/** Cost change per $ of conversion between two projections at year index i, split by driver. `bracketRate`
 *  is the federal bracket the moved dollars fall in; what federal tax moves beyond it is labelled by cause. */
function split(a: ProjectionResult, b: ProjectionResult, i: number, dConv: number, bracketRate: number): Costs {
  const c = zero();
  if (dConv <= 0) return c;
  const ra = a.rows[i], rb = b.rows[i], f = ra.inflationFactor;
  const per = (x: number) => x / f / dConv;
  const dFed = per(rb.fedTax - ra.fedTax);
  c.bracket = bracketRate;
  const rest = dFed - bracketRate;
  // Taxable SS moved when ordinary income moved by more than the conversion itself.
  const dOrdExtra = per(rb.ordIncome - ra.ordIncome) - 1;
  if (Math.abs(rest) > 0.005) {
    if (rb.totalSS > 0 && Math.abs(dOrdExtra) > 0.05) c.ss = rest;
    else if (Math.abs(rb.seniorBonus - ra.seniorBonus) > 1) c.bonus = rest;
    else c.ltcg = rest;
  }
  c.state = per(rb.stateTaxAmt - ra.stateTaxAmt);
  c.niit = per(rb.niit - ra.niit);
  c.aca = per(rb.acaPremium - ra.acaPremium);
  const a2 = a.rows[i + 2], b2 = b.rows[i + 2];
  if (a2 && b2) c.irmaa = (b2.irmaa - a2.irmaa) / a2.inflationFactor / dConv;
  return c;
}

const sum = (c: Costs) => DRIVERS.reduce((s, d) => s + c[d], 0);

export function measureYear(applied: Plan, base: ProjectionResult, i: number): Omit<YearAudit, 'claimed' | 'verdict' | 'note'> {
  const row = base.rows[i], f = row.inflationFactor;
  const baseConv = base.rows.map((r) => r.rothConv);
  const at = (delta: number) => {
    const o = baseConv.slice();
    o[i] = Math.max(0, o[i] + delta * f);
    return runProjection(applied, { conversionOverrides: o });
  };
  const ref = runProjection(applied, { conversionOverrides: baseConv });
  const upP = at(PROBE);
  const dUp = (upP.rows[i].rothConv - ref.rows[i].rothConv) / f;
  const up = split(ref, upP, i, dUp, upP.rows[i].marginalRate);
  let down: Costs | null = null;
  const conv = row.rothConv / f;
  if (conv > 1) {
    const dnP = at(-Math.min(PROBE, conv));
    const dDn = (ref.rows[i].rothConv - dnP.rows[i].rothConv) / f;
    down = split(dnP, ref, i, dDn, ref.rows[i].marginalRate);
  }
  let measured: Measured;
  if (conv > 1) {
    if (dUp < PROBE * 0.5) measured = { kind: 'balance' };
    else {
      const kinks = DRIVERS.map((d) => [d, up[d] - down![d]] as const).sort((x, y) => y[1] - x[1]);
      const total = sum(up) - sum(down!);
      measured = total >= KINK && kinks[0][1] >= KINK / 2 ? { kind: 'binding', driver: kinks[0][0], kink: total } : { kind: 'interior' };
    }
  } else if (dUp < PROBE * 0.5) {
    measured = { kind: 'no-lever' };
  } else {
    const other = DRIVERS.filter((d) => d !== 'bracket' && d !== 'state').map((d) => [d, up[d]] as const).sort((x, y) => y[1] - x[1]);
    measured = { kind: 'zero-cost', driver: other[0][1] >= DOMINANT ? other[0][0] : null };
  }
  return { age: row.ageA, conv, up, down, measured };
}

// ─── Claims ──────────────────────────────────────────────────────────────────

const CONV_CODES = new Set(['conv-bracket-headroom', 'conv-trad-cap', 'conv-optimizer-policy', 'conv-policy-zero']);

/** The driver a year's conversion note claims. Only text the app shows is read. */
export function claimOf(n: YearDecision | undefined, owned: boolean): Claimed {
  if (!n) return { kind: 'none' };
  if (!owned) return { kind: 'mode' };
  if (n.code === 'conv-bracket-headroom') return { kind: 'driver', driver: 'bracket' };
  if (n.code === 'conv-trad-cap') return { kind: 'driver', driver: 'balance' };
  if (/ACA/.test(n.text)) return { kind: 'driver', driver: 'aca' };
  return { kind: 'generic' };
}

export function verdictOf(m: Measured, c: Claimed): Verdict {
  if (c.kind === 'mode') return 'ok';
  const specific = (d: Driver | 'balance' | null): boolean => d != null;
  switch (m.kind) {
    case 'binding':
      if (c.kind === 'driver') return c.driver === m.driver ? 'ok' : 'wrong-driver';
      return 'missed';
    case 'balance':
      if (c.kind === 'driver') return c.driver === 'balance' ? 'ok' : 'wrong-driver';
      return 'missed';
    case 'interior':
      // The ACA text may name a cost it accepted without claiming it bound; anything else specific overclaims.
      if (c.kind === 'driver') return c.driver === 'aca' ? 'ok' : 'overclaim';
      return c.kind === 'generic' ? 'unverified-generic' : 'ok';
    case 'zero-cost':
      if (c.kind === 'driver') return c.driver === m.driver ? 'ok' : 'wrong-driver';
      if (specific(m.driver)) return 'missed';
      return c.kind === 'generic' ? 'unverified-generic' : 'ok';
    case 'no-lever':
      return c.kind === 'driver' && c.driver !== 'balance' ? 'overclaim' : 'ok';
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
  if (!any((r) => r.rmd > 0)) flag('names RMDs; plan has none', /RMDs would peak|continue into RMD years/);
  if (!any((r) => r.irmaa > 0)) flag('says RMDs push MAGI into IRMAA tiers; plan pays no IRMAA', /into higher brackets and IRMAA tiers/);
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
  const notes = attributeConversionNotes(proj.decisionNotes, applied.customPolicy?.source, { plan: applied, rows: proj.rows });
  const result = { ...fakeResult(run.goal, applied.customPolicy!.windows, run), projection: proj };
  const years: YearAudit[] = [];
  proj.rows.forEach((r, i) => {
    if (r.ageA < applied.personA.retirementAge) return;
    const m = measureYear(applied, proj, i);
    const n = notes.find((x) => x.ageA === r.ageA && CONV_CODES.has(x.code));
    const claimed = claimOf(n, owned);
    years.push({ ...m, claimed, verdict: verdictOf(m.measured, claimed), note: n?.text ?? '' });
  });
  return { runId: run.runId, engine: run.engine, goal: run.goal, tags: run.tags, owned, fidelity, years, textIssues: textIssues(applied, result, proj) };
}
