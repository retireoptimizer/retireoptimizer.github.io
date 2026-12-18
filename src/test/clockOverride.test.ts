import { describe, expect, it } from 'vitest';
import { FAKE_NOW } from './clockOverride';
import { PINNED_NOW, pinDate, unpinDate } from '../engine/__regression__/snapshotUtil';

const baselineYear = () => (FAKE_NOW === undefined ? new Date(Date.now()).getFullYear() : new Date(FAKE_NOW).getFullYear());

describe('clock override (FIREOPT_FAKE_NOW)', () => {
  it('starts each file on the faked instant when set, the real clock otherwise', () => {
    if (FAKE_NOW === undefined) {
      expect(Math.abs(Date.now() - performance.timeOrigin - performance.now())).toBeLessThan(60_000);
    } else {
      expect(new Date().toISOString()).toBe(new Date(FAKE_NOW).toISOString());
    }
    expect(new Date().getFullYear()).toBe(baselineYear());
  });

  it('lets pinDate win, and unpinDate return to the baseline clock', () => {
    pinDate();
    expect(new Date().toISOString()).toBe(new Date(PINNED_NOW).toISOString());
    unpinDate();
    expect(new Date().getFullYear()).toBe(baselineYear());
    if (FAKE_NOW !== undefined) expect(new Date().toISOString()).toBe(new Date(FAKE_NOW).toISOString());
  });
});
