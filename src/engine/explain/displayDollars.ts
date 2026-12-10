// Year notes are written in each year's nominal dollars. Today's-$ surfaces deflate them by
// their own row's year, so amounts match the table cells and charts beside them.
import type { ProjectionRow } from '../projection';
import type { YearDecision } from './yearDecisions';
import { deflateDollarsInText } from '../../lib/format';
import { irmaaHeadroomNote } from './headroom';

export function notesInDisplayDollars(notes: YearDecision[], rows: ProjectionRow[], real: boolean): YearDecision[] {
  if (!real) return notes;
  const index = new Map(rows.map((r, i) => [r.year, i]));
  return notes.map((n) => {
    const i = index.get(n.year);
    if (i === undefined) return n;
    // IRMAA notes mix two years' dollars (income year, premium year); the note deflates each itself.
    if (n.code === 'irmaa-tier') return { ...n, text: irmaaHeadroomNote(rows, i, { real: true })?.text ?? n.text };
    const f = rows[i].inflationFactor;
    return f === 1 ? n : { ...n, text: deflateDollarsInText(n.text, f) };
  });
}
