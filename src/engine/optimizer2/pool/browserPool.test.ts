import { describe, expect, it } from 'vitest';
import { POOL_MAX, createBrowserPool, poolSize } from './browserPool';

describe('browser improve pool', () => {
  it('size: one core left to the engine worker, capped at POOL_MAX', () => {
    expect(POOL_MAX).toBe(4);
    expect(poolSize(16)).toBe(4);
    expect(poolSize(8)).toBe(4);
    expect(poolSize(4)).toBe(3);
    expect(poolSize(2)).toBe(1);
    expect(poolSize(1)).toBe(1);
    expect(poolSize(undefined)).toBe(4);
    expect(poolSize(0)).toBe(4);
  });

  it('no Worker in this runtime → null (v2 runs in process)', async () => {
    expect(typeof Worker).toBe('undefined');
    expect(await createBrowserPool(2, 'http://localhost/')).toBeNull();
  });
});
