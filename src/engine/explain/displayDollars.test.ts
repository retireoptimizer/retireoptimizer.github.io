import { describe, it, expect } from 'vitest';
import { notesInDisplayDollars } from './displayDollars';
import { irmaaHeadroomNote } from './headroom';
import { IRMAA_TIERS_MFJ } from '../taxConstants';
import type { ProjectionRow } from '../projection';
import type { YearDecision } from './yearDecisions';

const rows = [{ year: 2030, inflationFactor: 2 }, { year: 2031, inflationFactor: 1 }] as ProjectionRow[];
const note = (year: number, text: string): YearDecision =>
  ({ year, ageA: 71, code: 'conv-optimizer-policy', severity: 'info', binding: false, text });

describe('notesInDisplayDollars', () => {
  it("deflates each note by its own row's year in today's $", () => {
    const out = notesInDisplayDollars([note(2030, 'income of $400,000; next dollar $3.71'), note(2031, '$10')], rows, true);
    expect(out.map((n) => n.text)).toEqual(['income of $200,000; next dollar $3.71', '$10']);
  });
  it('rebuilds IRMAA notes so income and premiums each use their own year', () => {
    const irmaaRows = [71, 72, 73].map((ageA, i) => ({
      year: 2030 + i, ageA, filingStatus: 'MFJ', magi: IRMAA_TIERS_MFJ[2].magiTop * 1.21, exemptInterest: 0,
      inflationFactor: [1.1, 1.15, 1.21][i],
    })) as ProjectionRow[];
    const nominal = irmaaHeadroomNote(irmaaRows, 0)!;
    expect(notesInDisplayDollars([nominal], irmaaRows, true)[0].text).toBe(irmaaHeadroomNote(irmaaRows, 0, { real: true })!.text);
  });

  it('returns the notes untouched in nominal mode', () => {
    const notes = [note(2030, '$400,000')];
    expect(notesInDisplayDollars(notes, rows, false)).toBe(notes);
  });
});
