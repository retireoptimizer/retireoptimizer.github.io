/** One-year identity check for roundTripValue outliers: in year `age` of the raw policy, convert the
 *  round-trip $X less and move the Roth share to pre-tax until the Roth draw falls by $X (bisection).
 *    RT_IN=<file> RT_ID=<id prefix> RT_AGES=63,64 HEAVY=1 pnpm exec vitest run --project opt src/engine/__study__/roundTripIdentity
 *  Research output, no assertions. */
import { readFileSync } from 'node:fs';
import { afterAll, it } from 'vitest';
import { pinDate, unpinDate } from '../__regression__/snapshotUtil';
import { fullScenarios } from '../__scorecard__/scenarios';
import { runProjection } from '../projection';
import { conversionsOff, ownedView } from '../strategy/optimizerInput';
import { expandPerYear } from '../optimizer2/core/years';
import type { BlendWindow } from '../blendPolicy';

pinDate();
afterAll(unpinDate);

it('identity', () => {
  const recs: Array<{ id: string; rawWindows: BlendWindow[] }> = JSON.parse(readFileSync(process.env.RT_IN!, 'utf8'));
  const rec = recs.find((r) => r.id.startsWith(process.env.RT_ID!))!;
  const plan0 = fullScenarios().find((s) => s.id === rec.id)!.plan();
  const plan = conversionsOff(plan0.conversion) ? ownedView(plan0) : plan0;
  const proj = (ws: BlendWindow[]) => runProjection(plan, { policy: { windows: ws, source: 'optimizer' } });
  const base = expandPerYear(plan, { windows: rec.rawWindows, source: 'optimizer' });
  const p0 = proj(base);
  const out = [`${rec.id} raw end ${Math.round(p0.endTaxAdjustedReal)}`];
  for (const age of process.env.RT_AGES!.split(',').map(Number)) {
    const k = base.findIndex((w) => w.fromAge === age);
    const row = p0.rows.find((r) => r.ageA === age)!;
    const rt = Math.min(row.rothConv, row.wdRth);
    const w = base[k];
    const at = (x: number) => {
      const ws = base.slice();
      ws[k] = { ...w, convAmt: Math.max(0, (w.convAmt ?? 0) - rt / row.inflationFactor), pctTraditional: w.pctTraditional + x, pctRoth: w.pctRoth - x };
      const p = proj(ws);
      return { p, r: p.rows.find((r) => r.ageA === age)! };
    };
    let lo = 0, hi = w.pctRoth;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(m).r.wdRth > row.wdRth - rt) lo = m; else hi = m; }
    const { p, r } = at((lo + hi) / 2);
    out.push(`  age ${age}: rt ${Math.round(rt)} | Δ year: conv ${Math.round(r.rothConv - row.rothConv)} trd ${Math.round(r.wdTrd - row.wdTrd)} rth ${Math.round(r.wdRth - row.wdRth)} tax ${Math.round(r.wdTax - row.wdTax)} ordInc ${Math.round(r.ordIncome - row.ordIncome)} fed ${Math.round(r.fedTax - row.fedTax)} state ${Math.round(r.stateTaxAmt - row.stateTaxAmt)} endTrad ${Math.round(r.endTraditional - row.endTraditional)} | end Δ ${Math.round(p.endTaxAdjustedReal - p0.endTaxAdjustedReal)}`);
  }
  console.log(out.join('\n'));
}, 600_000);
