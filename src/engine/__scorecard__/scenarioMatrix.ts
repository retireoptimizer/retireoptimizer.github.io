import type { Plan } from '../../schemas/plan';
import { defaultPlan } from '../../schemas/plan';
import { mulberry32 } from '../returnModels';
import { y2026 } from '../law';

/** Generated scenario matrix for the optimizer scorecard (redesign-plan §4.2).
 *
 *  `pairwiseRows` builds a covering array: every pair of levels from any two dimensions appears in
 *  at least one row. The rows are committed to scenarioMatrix.json so the corpus never drifts; the
 *  fast-tier test regenerates them and fails if the file is stale or a pair is uncovered.
 *
 *  `buildMatrixPlan` turns one row into a Plan. Ages derive from the calendar year, so callers pin
 *  the date (snapshotUtil.pinDate) — the same rule as the golden plans. */

export const MATRIX_DIMENSIONS = {
  household: ['single', 'couple', 'coupleDeath', 'wideGap'],
  assets: ['tradHeavy', 'rothHeavy', 'taxableHeavy', 'balanced', 'tight'],
  retireAge: ['50', '55', '60', '65', 'retired'],
  ss: ['62', '67', '70', 'none'],
  returns: ['flat', 'mid', 'high'],
  state: ['NONE', 'CA', 'IL', 'NY', 'CUSTOM'],
  feature: ['none', 'aca', 'pension', 'hsa', 'tips', 'qcd', 'lumpSum'],
  legacy: ['0', '25pct'],
  conversions: ['owned', 'modeOwned'],
} as const;

export type MatrixDim = keyof typeof MATRIX_DIMENSIONS;
export type MatrixRow = { [K in MatrixDim]: (typeof MATRIX_DIMENSIONS)[K][number] };

export const MATRIX_SEED = 20261025;

/** Greedy pairwise covering array (AETG-style): each new row is the best of 40 random greedy
 *  constructions, scored by how many still-uncovered pairs it covers. Deterministic for a seed. */
export function pairwiseRows(seed = MATRIX_SEED): MatrixRow[] {
  const dims = Object.keys(MATRIX_DIMENSIONS) as MatrixDim[];
  const levels = dims.map((d) => MATRIX_DIMENSIONS[d] as readonly string[]);
  const rand = mulberry32(seed);
  const key = (a: number, la: number, b: number, lb: number) => (a < b ? `${a}:${la}|${b}:${lb}` : `${b}:${lb}|${a}:${la}`);
  const uncovered = new Set<string>();
  for (let a = 0; a < dims.length; a++) for (let b = a + 1; b < dims.length; b++)
    for (let la = 0; la < levels[a].length; la++) for (let lb = 0; lb < levels[b].length; lb++) uncovered.add(key(a, la, b, lb));

  const gainOf = (row: number[]) => {
    let g = 0;
    for (let a = 0; a < row.length; a++) for (let b = a + 1; b < row.length; b++) if (uncovered.has(key(a, row[a], b, row[b]))) g++;
    return g;
  };

  const out: number[][] = [];
  while (uncovered.size > 0) {
    let best: number[] | null = null, bestGain = -1;
    for (let c = 0; c < 40; c++) {
      const order = dims.map((_, i) => i).sort(() => rand() - 0.5);
      const row: number[] = new Array(dims.length).fill(-1);
      for (const d of order) {
        let pick = 0, pickGain = -1;
        const start = Math.floor(rand() * levels[d].length);
        for (let k = 0; k < levels[d].length; k++) {
          const l = (start + k) % levels[d].length;
          let g = 0;
          for (let e = 0; e < dims.length; e++) if (row[e] >= 0 && uncovered.has(key(d, l, e, row[e]))) g++;
          if (g > pickGain) { pick = l; pickGain = g; }
        }
        row[d] = pick;
      }
      const g = gainOf(row);
      if (g > bestGain) { best = row; bestGain = g; }
    }
    for (let a = 0; a < dims.length; a++) for (let b = a + 1; b < dims.length; b++) uncovered.delete(key(a, best![a], b, best![b]));
    out.push(best!);
  }
  return out.map((row) => Object.fromEntries(dims.map((d, i) => [d, levels[i][row[i]]])) as MatrixRow);
}

export const matrixId = (r: MatrixRow): string =>
  `M-${r.household}-${r.assets}-r${r.retireAge}-ss${r.ss}-${r.returns}-${r.state}-${r.feature}-L${r.legacy}-${r.conversions}`;

// A stored ceiling, so the canonical 2026 top (2027 law-year plan, D4).
const BRACKET_12_TOP_MFJ = y2026.values.fedBracketsMFJ![1][0];

/** One matrix row as a Plan. Still-working people are 5 years from retirement and contribute;
 *  'retired' retires this year (current age = retirement age, no contributions). */
export function buildMatrixPlan(r: MatrixRow): Plan {
  const base = defaultPlan();
  const year = new Date().getFullYear();
  const retired = r.retireAge === 'retired';
  const retireA = retired ? 66 : Number(r.retireAge);
  const ageA = retired ? retireA : retireA - 5;
  const couple = r.household !== 'single';
  const gapB = r.household === 'wideGap' ? 10 : 2;
  const ageB = ageA - gapB;
  const retireB = retireA - gapB;
  const dob = (age: number) => `${year - age}-03-01`;

  const ssClaim = r.ss === 'none' ? 67 : Number(r.ss);
  const piaA = r.ss === 'none' ? 0 : 36000;
  const piaB = r.ss === 'none' ? 0 : 20000;
  const throughB = r.household === 'coupleDeath' ? Math.max(ageB + 1, retireB + 12) : 92;

  const spend = couple ? 85000 : 55000;
  const total = r.assets === 'tight' ? spend * 14 : couple ? 2_000_000 : 1_400_000;
  const mix: Record<MatrixRow['assets'], [number, number, number]> = {
    tradHeavy: [0.1, 0.8, 0.1], rothHeavy: [0.15, 0.25, 0.6], taxableHeavy: [0.65, 0.25, 0.1],
    balanced: [0.34, 0.33, 0.33], tight: [0.3, 0.5, 0.2],
  };
  const [fTax, fTrd, fRth] = mix[r.assets];
  const basisFrac = r.assets === 'taxableHeavy' ? 0.3 : 0.6;
  const shareA = couple ? 0.6 : 1;
  const account = (share: number, contrib: number) => ({
    taxable: Math.round(total * fTax * share), taxableBasis: Math.round(total * fTax * share * basisFrac),
    traditional: Math.round(total * fTrd * share), roth: Math.round(total * fRth * share),
    annualContribution: retired ? 0 : contrib, contribGrowth: { mode: 'fixed' as const, rate: 0.03 },
    contribSplit: { taxable: 0.3, traditional: 0.5, roth: 0.2 },
  });

  const [ret, infl] = r.returns === 'flat' ? [0, 0] : r.returns === 'mid' ? [0.04, 0.025] : [0.07, 0.03];
  const expenseStreams: Plan['expenseStreams'] = [
    { id: 'core', description: 'Core spending', whose: 'Household', startAge: retireA, end: { mode: 'lastSurvivor' }, survivorPct: couple ? 0.75 : 1, annualAmount: spend, inflationPct: { mode: 'cpi' } },
  ];
  const incomeStreams: Plan['incomeStreams'] = [];
  const lumpSumEvents: Plan['lumpSumEvents'] = [];
  const portfolioA = account(shareA, 25000);
  const portfolioB = couple ? account(1 - shareA, 15000) : undefined;
  let tipsLadder: Plan['portfolio']['tipsLadder'];
  let assumptionsExtra: Partial<Plan['assumptions']> = {};

  switch (r.feature) {
    case 'aca':
      assumptionsExtra = { modelACA: true, acaHouseholdSize: couple ? 2 : 1, acaBenchmarkPremium: couple ? 18000 : 9000, acaNoSubsidy: false };
      break;
    case 'pension':
      incomeStreams.push({ id: 'pension', description: 'Pension', whose: 'A', type: 'Pension', startAge: Math.max(retireA, 60), end: { mode: 'lastSurvivor' }, survivorPct: 0.5, annualAmount: 30000, growthPct: { mode: 'fixed', rate: 0.01 }, taxablePct: 1, stateTaxablePct: 1 });
      break;
    case 'hsa':
      Object.assign(portfolioA, { hsa: 90000, hsaReceipts: 12000 });
      expenseStreams.push({ id: 'medical', description: 'Medical', whose: 'Household', startAge: retireA, end: { mode: 'lastSurvivor' }, survivorPct: 1, annualAmount: 8000, inflationPct: { mode: 'fixed', rate: 0.045 }, category: 'medical' });
      break;
    case 'tips': {
      const first = year + Math.max(1, retireA - ageA);
      tipsLadder = {
        rungs: Array.from({ length: 6 }, (_, k) => ({
          id: `t${k}`, maturityYear: first + k, adjustedPrincipal: 30000, couponRate: 0.0125,
          account: k < 3 ? ('taxable' as const) : ('traditional' as const), whose: k < 3 ? ('Household' as const) : ('A' as const),
        })),
      };
      break;
    }
    case 'qcd':
      expenseStreams.push({ id: 'giving', description: 'Giving', whose: 'Household', startAge: Math.max(retireA, 71), end: { mode: 'lastSurvivor' }, survivorPct: 1, annualAmount: 15000, inflationPct: { mode: 'cpi' }, category: 'charitable' });
      break;
    case 'lumpSum':
      lumpSumEvents.push({ id: 'inherit', description: 'Inherited IRA', whose: 'A', bucket: 'inheritedPreTaxIRA', age: retireA + 3, amount: 300000 });
      break;
    case 'none':
      break;
  }

  const conversion: Plan['conversion'] = r.conversions === 'owned'
    ? { ...base.conversion, optimize: true }
    : { mode: 'bracket-fill', startAge: retireA, endAge: 73, autoAmount: 60000, bracketCeiling: BRACKET_12_TOP_MFJ, manualSchedule: {}, optimize: false };

  return {
    ...base,
    personA: { name: 'A', dob: dob(ageA), retirementAge: retireA, planThroughAge: 92, ssPIA: piaA, ssClaimAge: ssClaim },
    personB: couple ? { name: 'B', dob: dob(ageB), retirementAge: retireB, planThroughAge: throughB, ssPIA: piaB, ssClaimAge: ssClaim } : undefined,
    assumptions: {
      ...base.assumptions,
      taxableReturn: ret, tradReturn: ret, rothReturn: ret, inflation: infl,
      taxableDivYield: r.assets === 'taxableHeavy' ? 0.015 : 0, taxableQualifiedPct: 0.85,
      legacyTargetTaxAdjReal: r.legacy === '25pct' ? Math.round(total * 0.25) : 0,
      modelACA: false, acaBenchmarkPremium: 0,
      ...assumptionsExtra,
    },
    portfolio: { personA: portfolioA, personB: portfolioB, ...(tipsLadder ? { tipsLadder } : {}) },
    incomeStreams,
    expenseStreams,
    lumpSumEvents,
    withdrawalStrategy: 'taxfirst',
    withdrawalBracketCeiling: BRACKET_12_TOP_MFJ,
    conversion,
    state: r.state,
    ...(r.state === 'CUSTOM' ? { customStateTaxRate: 0.05 } : {}),
    customPolicy: undefined,
  };
}
