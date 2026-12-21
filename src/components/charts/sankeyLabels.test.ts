import { describe, it, expect } from 'vitest';
import { spreadLabels } from './sankeyLabels';

describe('spreadLabels', () => {
  it('leaves non-overlapping labels on their anchors', () => {
    expect(spreadLabels([{ anchor: 50, size: 26 }, { anchor: 150, size: 26 }], 0, 300)).toEqual([50, 150]);
  });

  it('separates labels of thin adjacent bars, in order, without overlap', () => {
    const items = [{ anchor: 100, size: 13 }, { anchor: 103, size: 13 }, { anchor: 106, size: 13 }];
    const c = spreadLabels(items, 0, 300);
    for (let i = 1; i < c.length; i++) expect(c[i] - c[i - 1]).toBeGreaterThanOrEqual(13 + 2 - 1e-9);
  });

  it('pulls labels crowded at the bottom back inside the bounds', () => {
    const items = [{ anchor: 295, size: 13 }, { anchor: 297, size: 13 }, { anchor: 299, size: 13 }];
    const c = spreadLabels(items, 0, 300);
    expect(c[2] + 6.5).toBeLessThanOrEqual(300);
    expect(c[0] - 6.5).toBeGreaterThanOrEqual(0);
  });
});
