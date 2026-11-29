import { describe, expect, it } from 'vitest';
import type { RunRecord } from './metrics';
import { absoluteGates, allGates, comparativeGates, gapLimit, pairRecords } from './gates';
import { diffMarkdown, htmlReport, summaryMarkdown } from './report';

/** Gate and report logic on synthetic records (fast tier). */

function rec(over: Partial<RunRecord> & Pick<RunRecord, 'runId' | 'goal'>): RunRecord {
  return {
    scenarioId: over.runId.split(' · ')[0], tags: ['t'], engine: 'x', key: null, error: null,
    metric: 1_000_000, ranOut: false, spend: null, age: null, endValue: 1_000_000, legacyTarget: 0,
    verify: { baseScore: 1_000_000, auditScore: 1_000_000, perturbScore: 1_000_000, gap: 0, gapPct: 0, floorScore: 900_000, floorMargin: -100_000, inversionsBefore: 0, inversionsAfter: 0, evaluations: 1 },
    stability: { 'spend×0.995': { dMetric: 1000, dist: 0.01, ranOut: false }, 'spend×1.005': { dMetric: -1000, dist: 0.01, ranOut: false } },
    starts: [{ id: 'a', headline: 1_000_000, metric: 1_000_000, policyHash: 'h', seconds: 1 }, { id: 'b', headline: 1_000_050, metric: 1_000_050, policyHash: 'g', seconds: 1 }],
    deterministic: true, idempotent: true, policyHash: 'h', evaluations: 100, seconds: 2, contractFailures: [],
    conversionYears: 3, tvPreTax: 0.5, tvConversion: 0, conversionsDisabled: false, conversionBenefit: null, years: [],
    ...over,
  };
}

const status = (gs: ReturnType<typeof absoluteGates>, id: string) => gs.find((g) => g.id === id)!.status;

describe('absolute gates', () => {
  it('pass on a clean record', () => {
    const gs = absoluteGates([rec({ runId: 'a · max-end-balance', goal: 'max-end-balance' })]);
    expect(gs.every((g) => g.status === 'pass')).toBe(true);
  });

  it('G4 fails above max($100, 0.01%) and on a feasible boundary', () => {
    const big = rec({ runId: 'a · max-end-balance', goal: 'max-end-balance' });
    big.verify = { ...big.verify!, gap: gapLimit(big.metric) + 1 };
    expect(status(absoluteGates([big]), 'G4')).toBe('fail');
    const short = rec({ runId: 'b · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 50000 });
    short.verify = { ...short.verify!, boundary: { probe: 50500, feasible: true, endValue: 10 } };
    expect(status(absoluteGates([short]), 'G4')).toBe('fail');
  });

  it('G4 judges Max Spending by the boundary only', () => {
    const slackEnd = rec({ runId: 'c · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 50000 });
    slackEnd.verify = { ...slackEnd.verify!, gap: gapLimit(slackEnd.metric) + 5000, boundary: { probe: 50500, feasible: false, endValue: 10 } };
    expect(status(absoluteGates([slackEnd]), 'G4')).toBe('pass');
  });

  it('G6 fails only when a start beats the shipped result', () => {
    const s = (id: string, headline: number, metric: number) => ({ id, headline, metric, policyHash: id, seconds: 1 });
    const g6 = (r: RunRecord) => status(absoluteGates([r]), 'G6');
    // Max End: limit max($100, 0.01%) = $100 on $1M.
    expect(g6(rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', starts: [s('x', 1_000_200, 1_000_200)] }))).toBe('fail');
    expect(g6(rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', starts: [s('x', 900_000, 900_000), s('y', 1_000_050, 1_000_050)] }))).toBe('pass');
    // Earliest Retire: an earlier age fails; the same age compares end balance.
    expect(g6(rec({ runId: 'b · min-retirement-age', goal: 'min-retirement-age', age: 56, metric: 500, starts: [s('x', -55, 400)] }))).toBe('fail');
    expect(g6(rec({ runId: 'c · min-retirement-age', goal: 'min-retirement-age', age: 55, metric: 500, starts: [s('x', -55, 560), s('y', -56 + 1, 500)] }))).toBe('pass');
    // Max Spending: one spend tolerance ($500 at $50K).
    expect(g6(rec({ runId: 'd · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 50_000, starts: [s('x', 50_400, 0)] }))).toBe('pass');
    expect(g6(rec({ runId: 'd · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 50_000, starts: [s('x', 50_600, 0)] }))).toBe('fail');
  });

  it('G7 ignores spending asymmetry within one tolerance', () => {
    const tiny = rec({ runId: 'f · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 200_000, stability: { 'spend×0.995': { dMetric: -35, dist: 0, ranOut: false }, 'spend×1.005': { dMetric: -70, dist: 0, ranOut: false } } });
    expect(status(absoluteGates([tiny]), 'G7')).toBe('pass');
  });

  it('G5, G7, G8 and G-C each catch their failure', () => {
    const floor = rec({ runId: 'a · max-end-balance', goal: 'max-end-balance' });
    floor.verify = { ...floor.verify!, floorMargin: 500 };
    expect(status(absoluteGates([floor]), 'G5')).toBe('fail');
    const jumpy = rec({ runId: 'b · max-end-balance', goal: 'max-end-balance', stability: { 'spend×0.995': { dMetric: 1000, dist: 0.3, ranOut: false } } });
    expect(status(absoluteGates([jumpy]), 'G7')).toBe('fail');
    const lopsided = rec({ runId: 'c · max-end-balance', goal: 'max-end-balance', stability: { 'spend×0.995': { dMetric: 1000, dist: 0, ranOut: false }, 'spend×1.005': { dMetric: -200, dist: 0, ranOut: false } } });
    expect(status(absoluteGates([lopsided]), 'G7')).toBe('fail');
    expect(status(absoluteGates([rec({ runId: 'd · max-end-balance', goal: 'max-end-balance', deterministic: false })]), 'G8')).toBe('fail');
    expect(status(absoluteGates([rec({ runId: 'e · max-end-balance', goal: 'max-end-balance', contractFailures: ['round-trip'] })]), 'G-C')).toBe('fail');
  });
});

describe('comparative gates', () => {
  const base = [
    rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', metric: 1_000_000 }),
    rec({ runId: 'b · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 60000 }),
    rec({ runId: 'c · min-retirement-age', goal: 'min-retirement-age', age: 60 }),
  ];

  it('pass when the candidate matches or beats the baseline', () => {
    const cand = [
      rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', metric: 1_000_500, seconds: 1 }),
      rec({ runId: 'b · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 61000, seconds: 1 }),
      rec({ runId: 'c · min-retirement-age', goal: 'min-retirement-age', age: 59, seconds: 1 }),
    ];
    const gs = comparativeGates(pairRecords(base, cand));
    expect(gs.map((g) => [g.id, g.status])).toEqual([['G1', 'pass'], ['G2', 'pass'], ['G3', 'pass'], ['G9', 'pass'], ['G12', 'pass']]);
  });

  it('fail on a loss, a slower run and spikier schedules', () => {
    const cand = [
      rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', metric: 999_000, seconds: 9, conversionYears: 9 }),
      rec({ runId: 'b · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 59000 }),
      rec({ runId: 'c · min-retirement-age', goal: 'min-retirement-age', age: 61 }),
    ];
    const gs = comparativeGates(pairRecords(base, cand));
    expect(gs.every((g) => g.status === 'fail')).toBe(true);
  });

  it('G12 skips runs where only one engine converts', () => {
    const b0 = base.map((r) => ({ ...r, conversionYears: 0, tvPreTax: 0.5 }));
    const cand = [
      rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', metric: 1_050_000, seconds: 1, conversionYears: 9, tvPreTax: 5 }),
      rec({ runId: 'b · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 61000, seconds: 1, conversionYears: 0 }),
      rec({ runId: 'c · min-retirement-age', goal: 'min-retirement-age', age: 59, seconds: 1, conversionYears: 0, tvPreTax: 0.6 }),
    ];
    const g12 = comparativeGates(pairRecords(b0, cand)).find((g) => g.id === 'G12')!;
    expect(g12.failures.map((f) => f.detail)).toEqual(['median total variation 0.60 > 0.50']);
  });

  it('G2 within max($500, 0.25%); G9 on the paired median ratio with a 60 s per-run floor', () => {
    const cand = [
      rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', metric: 1_000_000, seconds: 50 }),
      rec({ runId: 'b · max-sustainable-spending', goal: 'max-sustainable-spending', spend: 59_600, seconds: 1 }),
      rec({ runId: 'c · min-retirement-age', goal: 'min-retirement-age', age: 60, seconds: 1 }),
    ];
    const gs = comparativeGates(pairRecords(base, cand));
    expect(gs.find((g) => g.id === 'G2')!.status).toBe('pass');
    // Ratios 25, 0.5, 0.5: median 0.5; 50 s ≤ max(1.2 × 2 s, 60 s); p95 50 s > 2 s fails alone.
    expect(gs.find((g) => g.id === 'G9')!.failures.map((f) => f.detail)).toEqual(['p95 50.0s > 2.0s']);
  });

  it('G9: Max End timings alone pass a median up to 1.02× (D3 amended 2026-11-28)', () => {
    // Ratios r, r, 0.5 (median r); p95 10r s ≤ 100 s.
    const me = (r: number) => {
      const run = (id: string, seconds: number) => rec({ runId: `${id} · max-end-balance`, goal: 'max-end-balance', seconds });
      const b = [run('a', 10), run('b', 10), run('c', 100)];
      const c = [run('a', 10 * r), run('b', 10 * r), run('c', 50)];
      return comparativeGates(pairRecords(b, c)).find((g) => g.id === 'G9')!.failures.map((f) => f.detail);
    };
    expect(me(1.01)).toEqual([]);
    expect(me(1.03)).toEqual(['median per-run ratio 1.03× > 1.02×']);
  });

  it('allGates lists every gate once, comparative ones n/a without a baseline', () => {
    const gs = allGates(base);
    expect(gs.map((g) => g.id)).toEqual(['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10', 'G11', 'G12', 'G-C']);
    expect(gs.find((g) => g.id === 'G1')!.status).toBe('n/a');
  });
});

describe('reports', () => {
  const base = [rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', years: [{ age: 65, wdTax: 1, wdTrd: 2, wdRth: 3, rmd: 0, conv: 4, ordIncome: 5, fedTax: 6, stateTax: 7, irmaa: 0, aca: 0, up: 0.22, down: 0.12 }] })];
  const cand = [rec({ runId: 'a · max-end-balance', goal: 'max-end-balance', metric: 990_000 })];

  it('summary, diff and html render the key facts', () => {
    expect(summaryMarkdown('v1', 'core', base, 'now')).toContain('| a · max-end-balance | $1000.0K |');
    const diff = diffMarkdown('v1', 'v2', 'core', base, cand, 'now');
    expect(diff).toContain('| max-end-balance | 0 | 0 | 1 |');
    expect(diff).toContain('-$10.0K');
    const html = htmlReport('core', { v1: base, v2: cand }, 'now');
    expect(html).toContain('<polyline');
    expect(html).toContain('22%/12%');
  });
});
