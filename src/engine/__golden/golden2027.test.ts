import { afterAll, describe, expect, it, vi } from 'vitest';
import { runAndCompare, runAndCompareHsa, runAndCompareQcd, runAndCompareTips } from './harness';
import { unpinDate } from '../__regression__/snapshotUtil';
import { asOfYear } from '../asOf';
import { lawFor } from '../law';
import {
  planA_simple, planC_bracketFillConv, planF_allTradCouple, planQ_qcdGiver, planR_hsaEarlyRetiree, planS_tipsLadder,
} from './plans';

/**
 * 2027-pinned goldens (2027 law-year plan, D7 / P5.4): the same plans as the 2026 goldens, with the
 * clock in mid-2027, so year 0 runs on the published 2027 law (`y2027.ts`). Stored as NEW files
 * `<plan>.2027[.<cols>].csv` beside the 2026 ones, which stay the anchor and are never regenerated
 * for a law year. Create once with `CREATE_GOLDENS=1 pnpm vitest run golden2027` (writes only
 * missing files). Review notes vs the 2026 CSVs: ~/.claude/plans/law-year-2027-p54-golden-notes.md.
 */
vi.useFakeTimers({ toFake: ['Date'] }); // at load, so plan fixtures see 2027 too
vi.setSystemTime(new Date('2027-06-15T12:00:00Z'));
afterAll(unpinDate);

const Y = '2027';

describe('Golden projection snapshots, 2027 law year', () => {
  it('runs on published 2027 law', () => {
    expect(asOfYear()).toBe(2027);
    expect(lawFor(2027).estimated.size).toBe(0);
  });

  it('Plan A — Simple couple, taxfirst, IL', () => {
    const r = runAndCompare(`planA_simple.${Y}`, planA_simple());
    expect(r.ok, r.message).toBe(true);
  });

  it('Plan C — Couple, bracket-fill conversions through age 73', () => {
    const r = runAndCompare(`planC_bracketFillConv.${Y}`, planC_bracketFillConv());
    expect(r.ok, r.message).toBe(true);
  });

  it('Plan F — All-Trad couple, severe RMD, bracket-fill conversions', () => {
    const r = runAndCompare(`planF_allTradCouple.${Y}`, planF_allTradCouple());
    expect(r.ok, r.message).toBe(true);
  });

  it('Plan Q — QCD giver, NY (covers NY 2027 rates)', () => {
    const r = runAndCompare(`planQ_qcdGiver.${Y}`, planQ_qcdGiver());
    expect(r.ok, r.message).toBe(true);
    const q = runAndCompareQcd(`planQ_qcdGiver.${Y}`, planQ_qcdGiver());
    expect(q.ok, q.message).toBe(true);
  });

  it('Plan R — HSA early retiree, ACA', () => {
    const r = runAndCompare(`planR_hsaEarlyRetiree.${Y}`, planR_hsaEarlyRetiree());
    expect(r.ok, r.message).toBe(true);
    const h = runAndCompareHsa(`planR_hsaEarlyRetiree.${Y}`, planR_hsaEarlyRetiree());
    expect(h.ok, h.message).toBe(true);
  });

  it('Plan S — TIPS ladder', () => {
    const r = runAndCompare(`planS_tipsLadder.${Y}`, planS_tipsLadder());
    expect(r.ok, r.message).toBe(true);
    const t = runAndCompareTips(`planS_tipsLadder.${Y}`, planS_tipsLadder());
    expect(t.ok, t.message).toBe(true);
  });
});
