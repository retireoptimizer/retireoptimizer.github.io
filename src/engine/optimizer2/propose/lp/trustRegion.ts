/** Trust region over the model's binaries (solve-time spike, P2.3→P2.4).
 *
 *  Every binary family in the model is a monotone threshold indicator per piece and year (SS
 *  ordering `ssz`, LTCG band closed `ltz`, IRMAA tier reached `irz`, NIIT on its NII branch `niz`, ACA MAGI past breakpoint `acz`, bracket-fill headroom open / past the cap `cvz`, senior bonus fully phased out `sbz`, draws on rather than a surplus sweep `suz`, tax-from-brokerage regimes `taz` / `tbz`, ordinary income past the deduction `ugz`): z_j = 1 means the quantity has
 *  passed threshold j. A year's regime is the number of ones. The region keeps binaries free only
 *  within `width` regimes of a centre solution and fixes the rest at the values the centre implies. */
import type { LpBuilder } from './lpText';

const FAMILY = /^(ssz|ltz|irz|niz|sbz|suz|taz|tbz|acz|cvz|ugz)(\d+)_(\d+)$/;

export interface RegionStats { free: number; fixed: number }

/** Fix binaries more than `width` regimes from the centre. `centre(name)` is the centre's 0/1 value. */
export function applyTrustRegion(lp: LpBuilder, centre: (name: string) => number, width: number): RegionStats {
  const fams = new Map<string, Array<{ j: number; name: string }>>();
  for (const name of lp.binaryNames) {
    const m = FAMILY.exec(name);
    if (!m) continue;
    const key = `${m[1]}_${m[3]}`;
    if (!fams.has(key)) fams.set(key, []);
    fams.get(key)!.push({ j: Number(m[2]), name });
  }
  let free = 0, fixed = 0;
  for (const members of fams.values()) {
    members.sort((a, b) => a.j - b.j);
    const r = members.reduce((n, x) => n + (centre(x.name) > 0.5 ? 1 : 0), 0);
    members.forEach((x, idx) => {
      if (idx < r - width) { lp.fix(x.name, 1); fixed++; }
      else if (idx >= r + width) { lp.fix(x.name, 0); fixed++; }
      else free++;
    });
  }
  return { free, fixed };
}

/** Binaries that sit on the region's edge in `sol` (the answer wants to move further). */
export function edgeHits(lp: LpBuilder, centre: (name: string) => number, sol: (name: string) => number, width: number): number {
  const fams = new Map<string, string[]>();
  for (const name of lp.binaryNames) {
    const m = FAMILY.exec(name);
    if (!m) continue;
    const key = `${m[1]}_${m[3]}`;
    if (!fams.has(key)) fams.set(key, []);
    fams.get(key)!.push(name);
  }
  let hits = 0;
  for (const members of fams.values()) {
    members.sort((a, b) => Number(FAMILY.exec(a)![2]) - Number(FAMILY.exec(b)![2]));
    const r0 = members.reduce((n, x) => n + (centre(x) > 0.5 ? 1 : 0), 0);
    const r1 = members.reduce((n, x) => n + (sol(x) > 0.5 ? 1 : 0), 0);
    if (Math.abs(r1 - r0) >= width && (r1 - width >= 0 || r1 + width <= members.length)) {
      // moved the full width and there was room to go further
      if ((r1 > r0 && r1 < members.length) || (r1 < r0 && r1 > 0)) hits++;
    }
  }
  return hits;
}
