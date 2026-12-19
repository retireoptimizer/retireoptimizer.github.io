/** Companion to roundTripValue: for plans saved with RT_WINDOWS=1, re-project the raw and the
 *  normalized policy and print, year by year, the fields that differ (first divergence first).
 *    RT_IN=<file> HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/roundTripDiff
 *  Research output, no assertions. */
import { readFileSync } from 'node:fs';
import { afterAll, describe, it } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import { runProjection, type ProjectionRow } from '../projection';
import { conversionsOff, ownedView } from '../strategy/optimizerInput';
import type { BlendWindow } from '../blendPolicy';

pinDate();
afterAll(unpinDate);

const IN = process.env.RT_IN ?? '';
const ALL = process.env.RT_ROWS === 'all' || process.env.RT_ROWS === 'raw';
const RAW = process.env.RT_ROWS === 'raw'; // every differing row, balances included
const ONLY_ID = process.env.RT_ID;
const saved: Array<{ id: string; rawWindows: BlendWindow[]; normWindows: BlendWindow[] }> = IN ? JSON.parse(readFileSync(IN, 'utf8')) : [];

const FIELDS: Array<keyof ProjectionRow> = [
  'rothConv', 'wdTax', 'wdTrd', 'wdRth', 'rmd', 'ordIncome', 'ltcg', 'magi', 'fedTax', 'stateTaxAmt', 'irmaa', 'niit',
  'acaPremium', 'earlyWdPenalty', 'taxFromBrokerage', 'realizedGain', 'qcd', 'endTaxable', 'endTraditional', 'endRoth', 'endTaxAdjusted', 'shortfall',
];

describe('round-trip diff', { timeout: 600_000 }, () => {
  const scenarios = new Map(fullScenarios().map((s) => [s.id, s]));
  for (const rec of saved.filter((r) => !ONLY_ID || r.id.startsWith(ONLY_ID))) {
    it(rec.id, () => {
      const plan0 = scenarios.get(rec.id)!.plan();
      const plan = conversionsOff(plan0.conversion) ? ownedView(plan0) : plan0;
      const a = runProjection(plan, { policy: { windows: rec.rawWindows, source: 'optimizer' } });
      const b = runProjection(plan, { policy: { windows: rec.normWindows, source: 'optimizer' } });
      const out: string[] = [`${rec.id}: end raw ${Math.round(a.endTaxAdjustedReal)} norm ${Math.round(b.endTaxAdjustedReal)} Δ ${Math.round(a.endTaxAdjustedReal - b.endTaxAdjustedReal)}`];
      let shown = 0;
      for (let i = 0; i < a.rows.length && (ALL || shown < 14); i++) {
        const ra = a.rows[i], rb = b.rows[i];
        const d = FIELDS
          .map((f) => [f, Number(ra[f] ?? 0) - Number(rb[f] ?? 0), Number(ra[f] ?? 0)] as const)
          .filter(([, x]) => Math.abs(x) > 1)
          .map(([f, x, v]) => `${f} ${x > 0 ? '+' : ''}${Math.round(x)}${f === 'rothConv' || f === 'wdRth' || f === 'wdTrd' ? ` (raw ${Math.round(v)})` : ''}`);
        if (!d.length || (ALL && !RAW && d.every((x) => /^end|^shortfall/.test(x)) && i < a.rows.length - 3)) continue;
        shown++;
        out.push(`  age ${ra.ageA}${ra.ageB != null ? `/${ra.ageB}` : ''} ${ra.filingStatus}: ${d.join(', ')}`);
      }
      if (process.env.RT_WIN) {
        const [lo, hi] = process.env.RT_WIN.split('-').map(Number);
        const f = (w: BlendWindow) => `${w.fromAge}-${w.toAge} T${w.pctTaxable.toFixed(3)} P${w.pctTraditional.toFixed(3)} R${w.pctRoth.toFixed(3)} c${w.convAmt ?? '-'}${w.tradCap != null ? ` cap${w.tradCap}` : ''}`;
        out.push('  raw:  ' + rec.rawWindows.filter((w) => w.toAge >= lo && w.fromAge <= hi).map(f).join(' | '));
        out.push('  norm: ' + rec.normWindows.filter((w) => w.toAge >= lo && w.fromAge <= hi).map(f).join(' | '));
      }
      console.log(out.join('\n'));
    });
  }
});
