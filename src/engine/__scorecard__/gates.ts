import type { RunRecord } from './metrics';

/** Gates G1–G12 and G-C (redesign-plan §8.1–8.2), evaluated on scorecard records.
 *
 *  Absolute gates (G4–G8, G-C) apply to one engine; G6 needs records scored with the engine's
 *  starts (`ScoreOptions.starts`, P5.9). Comparative gates (G1–G3, G9, G12) need a baseline engine
 *  and a candidate. G10 (MC-aware) is not built (D13); G11 (engine untouched) is judged by the test
 *  suites, not here. */

export type GateId = 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7' | 'G8' | 'G9' | 'G10' | 'G11' | 'G12' | 'G-C';

export interface GateResult {
  id: GateId;
  name: string;
  status: 'pass' | 'fail' | 'n/a';
  /** Runs the gate looked at, and the runIds that failed it. */
  checked: number;
  failures: Array<{ runId: string; detail: string }>;
  note?: string;
}

export const GATE_NAMES: Record<GateId, string> = {
  G1: 'Max End quality', G2: 'Max Spending quality', G3: 'Earliest Retire quality', G4: 'Local optimality',
  G5: 'Floor', G6: 'Start independence', G7: 'Stability', G8: 'Determinism', G9: 'Runtime',
  G10: 'MC-aware', G11: 'Engine untouched', G12: 'Presentation', 'G-C': 'Contracts',
};

const k = (n: number) => `${n < 0 ? '-' : ''}$${(Math.abs(n) / 1000).toFixed(1)}K`;
/** G4 threshold: max($100, 0.01% of the metric). */
export const gapLimit = (metric: number) => Math.max(100, Math.abs(metric) * 1e-4);
/** G7 policy-distance limit (amended 0.05 → 0.10, §0.7 2026-11-28). */
const DIST_LIMIT = 0.1;
/** Max Spending tolerance (the bisection's, as G2 / the verifier's boundary). */
const spendTol = (spend: number) => Math.max(500, 0.0025 * spend);
const ASYM_LIMIT = 0.1;

function gate(id: GateId, recs: RunRecord[], test: (r: RunRecord) => string | null, note?: string): GateResult {
  const failures: GateResult['failures'] = [];
  for (const r of recs) {
    const d = test(r);
    if (d) failures.push({ runId: r.runId, detail: d });
  }
  return { id, name: GATE_NAMES[id], status: recs.length === 0 ? 'n/a' : failures.length ? 'fail' : 'pass', checked: recs.length, failures, note };
}

const na = (id: GateId, note: string): GateResult => ({ id, name: GATE_NAMES[id], status: 'n/a', checked: 0, failures: [], note });

const ok = (recs: RunRecord[]) => recs.filter((r) => !r.error);

export function absoluteGates(recs: RunRecord[]): GateResult[] {
  const good = ok(recs);
  return [
    // Max Spending is judged by the boundary only (§0.7 2026-11-28): its metric is the end balance
    // at the solved spend, and slack there that can't fund spend + tolerance is not a missed goal.
    gate('G4', good.filter((r) => r.verify), (r) => {
      const v = r.verify!;
      if (r.goal !== 'max-sustainable-spending' && v.gap > gapLimit(r.metric)) return `gap ${k(v.gap)} (${v.gapPct.toFixed(3)}%) > ${k(gapLimit(r.metric))}`;
      if (v.boundary?.feasible) return r.goal === 'min-retirement-age' ? `age ${v.boundary.probe} is feasible` : `spend ${k(v.boundary.probe)} is feasible`;
      return null;
    }),
    gate('G5', good.filter((r) => r.verify && Number.isFinite(r.verify.floorScore) && !r.ranOut), (r) =>
      r.verify!.floorMargin > 1 ? `floor beats result by ${k(r.verify!.floorMargin)}` : null),
    // G6 (amended §0.7 2026-11-28): no independent start beats the shipped result by more than
    // max($100, 0.01%) (Max Spending: one spend tolerance; Earliest Retire: an earlier age, or more
    // end balance at the same age).
    gate('G6', good.filter((r) => r.starts && r.starts.length > 0), (r) => {
      const beats: string[] = [];
      for (const x of r.starts!) {
        if (r.goal === 'min-retirement-age') {
          if (-x.headline < r.age!) beats.push(`${x.id} age ${-x.headline} < ${r.age}`);
          else if (-x.headline === r.age && x.metric - r.metric > gapLimit(r.metric)) beats.push(`${x.id} +${k(x.metric - r.metric)}`);
        } else if (r.goal === 'max-sustainable-spending') {
          if (x.headline - r.spend! > spendTol(r.spend!)) beats.push(`${x.id} spend +${k(x.headline - r.spend!)}`);
        } else if (x.metric - r.metric > gapLimit(r.metric)) beats.push(`${x.id} +${k(x.metric - r.metric)}`);
      }
      return beats.length ? `start beats shipped: ${beats.join(', ')}` : null;
    }),
    gate('G7', good.filter((r) => r.stability), (r) => {
      const s = r.stability!;
      const bad: string[] = [];
      for (const [n, x] of Object.entries(s)) if (x.dist > DIST_LIMIT) bad.push(`${n} dist ${x.dist.toFixed(3)}`);
      // Symmetry only for spending: a returns nudge compounds over decades, so its effect is convex
      // by nature (−$0.88M vs +$1.03M on a $6M plan) and says nothing about the search.
      for (const [lo, hi] of [['spend×0.995', 'spend×1.005']] as const) {
        const a = s[lo]?.dMetric, b = s[hi]?.dMetric;
        if (a == null || b == null) continue;
        const m = Math.max(Math.abs(a), Math.abs(b));
        // Responses within one tolerance are noise (a Max Spending run moving $70/yr).
        const floor = r.goal === 'max-sustainable-spending' && r.spend != null ? spendTol(r.spend) : 100;
        if (m > floor && Math.abs(a + b) > ASYM_LIMIT * m) bad.push(`${lo}/${hi} asymmetric ${k(a)} / ${k(b)}`);
      }
      return bad.length ? bad.join('; ') : null;
    }),
    gate('G8', good.filter((r) => r.deterministic != null), (r) => (r.deterministic ? null : 'two runs differ')),
    gate('G-C', recs, (r) => (r.contractFailures.length ? r.contractFailures.join(', ') : null)),
  ];
}

const quantile = (xs: number[], q: number) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};
const median = (xs: number[]) => quantile(xs, 0.5);

/** D3's median cap on Max End timings alone (amended 2026-11-28, §0.7). */
export const D3_MEDIAN_MAX_END = 1.02;

export interface Pair { runId: string; base: RunRecord; cand: RunRecord; }

export function pairRecords(base: RunRecord[], cand: RunRecord[]): Pair[] {
  const b = new Map(base.map((r) => [r.runId, r]));
  return cand.filter((c) => b.has(c.runId)).map((c) => ({ runId: c.runId, base: b.get(c.runId)!, cand: c }));
}

export function comparativeGates(pairs: Pair[]): GateResult[] {
  const okPairs = pairs.filter((p) => !p.base.error && !p.cand.error);
  const byGoal = (g: RunRecord['goal']) => okPairs.filter((p) => p.cand.goal === g).map((p) => ({ ...p.cand, _base: p.base }));
  type R = RunRecord & { _base: RunRecord };
  const g1 = gate('G1', byGoal('max-end-balance'), (r) => {
    const b = (r as R)._base;
    return r.metric < b.metric - 1 ? `${k(r.metric)} < v-base ${k(b.metric)} (${k(r.metric - b.metric)})` : null;
  });
  const g2 = gate('G2', byGoal('max-sustainable-spending'), (r) => {
    const b = (r as R)._base;
    // §8.1 amended 2026-11-21: both bisections stop at max($500, 0.25%).
    const tol = Math.max(500, 0.0025 * (b.spend ?? 0));
    if ((r.spend ?? 0) < (b.spend ?? 0) - tol) return `spend ${k(r.spend ?? 0)} < ${k(b.spend ?? 0)} − ${k(tol)}`;
    if (r.ranOut) return 'ran out';
    if (r.endValue < r.legacyTarget - 1) return 'legacy missed';
    return null;
  });
  const g3 = gate('G3', byGoal('min-retirement-age'), (r) => {
    const b = (r as R)._base;
    if ((r.age ?? Infinity) > (b.age ?? Infinity)) return `age ${r.age} > ${b.age}`;
    if (r.age === b.age && r.metric < b.metric - 1) return `same age, metric ${k(r.metric - b.metric)}`;
    if (r.contractFailures.includes('pre-59-pre-tax')) return 'pre-59½ early withdrawal';
    return null;
  });

  // D3 as amended (2026-11-15, 2026-11-21, 2026-11-28): median of per-run candidate / base ≤ 1.0
  // (Max End alone ≤ 1.02), p95 ≤ base p95, per run ≤ max(1.2 × base, 60 s). Only meaningful on
  // paired timings taken under the same load.
  const bs = okPairs.map((p) => p.base.seconds), cs = okPairs.map((p) => p.cand.seconds);
  const ratio = median(okPairs.map((p) => p.cand.seconds / Math.max(p.base.seconds, 1e-9)));
  const ratioCap = okPairs.every((p) => p.cand.goal === 'max-end-balance') ? D3_MEDIAN_MAX_END : 1;
  const g9fail: GateResult['failures'] = [];
  if (ratio > ratioCap) g9fail.push({ runId: '(all)', detail: `median per-run ratio ${ratio.toFixed(2)}× > ${ratioCap.toFixed(2)}×` });
  if (quantile(cs, 0.95) > quantile(bs, 0.95)) g9fail.push({ runId: '(all)', detail: `p95 ${quantile(cs, 0.95).toFixed(1)}s > ${quantile(bs, 0.95).toFixed(1)}s` });
  for (const p of okPairs) {
    const cap = Math.max(1.2 * p.base.seconds, 60);
    if (p.cand.seconds > cap) g9fail.push({ runId: p.runId, detail: `${p.cand.seconds.toFixed(1)}s > max(1.2 × ${p.base.seconds.toFixed(1)}s, 60s)` });
  }
  const g9: GateResult = { id: 'G9', name: GATE_NAMES.G9, status: okPairs.length ? (g9fail.length ? 'fail' : 'pass') : 'n/a', checked: okPairs.length, failures: g9fail, note: 'D3 (amended): paired Node timings only; scorecard seconds are not; browser timing is §9.3' };

  // G12 as amended (2026-11-24): only runs where both engines agree on converting or not; a run where one
  // engine adopts conversions the other rejected is a value call (G1–G3), not schedule shape.
  const g12fail: GateResult['failures'] = [];
  for (const goal of ['max-end-balance', 'max-sustainable-spending', 'min-retirement-age'] as const) {
    const ps = okPairs.filter((p) => p.cand.goal === goal && (p.cand.conversionYears > 0) === (p.base.conversionYears > 0));
    if (!ps.length) continue;
    const shape = (r: RunRecord) => r.tvPreTax + r.tvConversion / 50000;
    const [cy, by] = [median(ps.map((p) => p.cand.conversionYears)), median(ps.map((p) => p.base.conversionYears))];
    const [ct, bt] = [median(ps.map((p) => shape(p.cand))), median(ps.map((p) => shape(p.base)))];
    if (cy > by) g12fail.push({ runId: goal, detail: `median conversion years ${cy} > ${by}` });
    if (ct > bt + 1e-9) g12fail.push({ runId: goal, detail: `median total variation ${ct.toFixed(2)} > ${bt.toFixed(2)}` });
  }
  const g12: GateResult = { id: 'G12', name: GATE_NAMES.G12, status: okPairs.length ? (g12fail.length ? 'fail' : 'pass') : 'n/a', checked: okPairs.length, failures: g12fail };

  return [g1, g2, g3, g9, g12];
}

export function allGates(cand: RunRecord[], pairs?: Pair[]): GateResult[] {
  const abs = absoluteGates(cand);
  const cmp = pairs ? comparativeGates(pairs) : (['G1', 'G2', 'G3', 'G9', 'G12'] as GateId[]).map((id) => na(id, 'needs a baseline engine'));
  const byId = new Map([...abs, ...cmp].map((g) => [g.id, g]));
  byId.set('G10', na('G10', 'MC subset not built yet'));
  byId.set('G11', na('G11', 'judged by test:fast (bitExact, golden CSVs)'));
  return (Object.keys(GATE_NAMES) as GateId[]).map((id) => byId.get(id)!);
}

export const stats = { median, quantile };
