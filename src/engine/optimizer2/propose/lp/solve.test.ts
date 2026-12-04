import { beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import { loadHighs, setHighsLoader, solveLp } from './solve';
import { nodeHighsLoader } from './highsNode';

const LP_2VAR = `Maximize
 obj: 3 x + 2 y
Subject To
 c1: x + y <= 4
 c2: x + 3 y <= 6
Bounds
 x <= 3
End
`;

// 0/1 knapsack, capacity 10; the optimum (49: b + c + d) is checked against enumeration.
const ITEMS = [
  { name: 'a', w: 5, v: 20 },
  { name: 'b', w: 4, v: 23 },
  { name: 'c', w: 3, v: 18 },
  { name: 'd', w: 2, v: 8 },
  { name: 'e', w: 6, v: 25 },
];
const CAP = 10;
const MIP_KNAPSACK = `Maximize
 obj: ${ITEMS.map((i) => `${i.v} ${i.name}`).join(' + ')}
Subject To
 cap: ${ITEMS.map((i) => `${i.w} ${i.name}`).join(' + ')} <= ${CAP}
Binary
 ${ITEMS.map((i) => i.name).join(' ')}
End
`;

function bruteForceKnapsack(): number {
  let best = 0;
  for (let mask = 0; mask < 1 << ITEMS.length; mask++) {
    let w = 0;
    let v = 0;
    ITEMS.forEach((it, k) => {
      if (mask & (1 << k)) { w += it.w; v += it.v; }
    });
    if (w <= CAP) best = Math.max(best, v);
  }
  return best;
}

let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

describe('solveLp (HiGHS)', () => {
  it('loads once and caches the instance', async () => {
    expect(await loadHighs()).toBe(highs);
  });

  it('solves a 2-variable LP', () => {
    const r = solveLp(highs, LP_2VAR);
    expect(r.status).toBe('optimal');
    expect(r.objective).toBeCloseTo(11, 9);
    expect(r.values.get('x')).toBeCloseTo(3, 9);
    expect(r.values.get('y')).toBeCloseTo(1, 9);
    expect(r.numIntegers).toBe(0);
    expect(r.mipGap).toBeNull();
    expect(r.nodes).toBe(0);
  });

  it('solves a small MIP to proven optimality', () => {
    const r = solveLp(highs, MIP_KNAPSACK);
    expect(r.status).toBe('optimal');
    expect(r.numIntegers).toBe(ITEMS.length);
    expect(r.objective).toBeCloseTo(bruteForceKnapsack(), 9);
    expect(r.mipGap).not.toBeNull();
    expect(r.mipGap!).toBeLessThanOrEqual(1e-6);
    for (const it of ITEMS) expect([0, 1]).toContain(Math.round(r.values.get(it.name)!));
  });

  it('reports infeasible without throwing', () => {
    const r = solveLp(highs, 'Minimize\n obj: x\nSubject To\n c1: x >= 2\nBounds\n x <= 1\nEnd\n');
    expect(r.status).toBe('infeasible');
    expect(r.objective).toBeNull();
    expect(r.values.size).toBe(0);
  });

  it('is deterministic: identical text gives identical results', () => {
    for (const text of [LP_2VAR, MIP_KNAPSACK]) {
      const a = solveLp(highs, text);
      const b = solveLp(highs, text);
      expect(b.status).toBe(a.status);
      expect(b.objective).toBe(a.objective);
      expect(b.nodes).toBe(a.nodes);
      expect([...b.values]).toEqual([...a.values]);
    }
  });
});
