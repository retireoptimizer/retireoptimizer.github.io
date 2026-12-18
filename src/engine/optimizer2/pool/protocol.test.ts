import { afterEach, describe, expect, it, vi } from 'vitest';
import { poolRunner, type PoolEndpoint, type PoolMessage, type PoolReply } from './protocol';
import { setAsOfYear } from '../../asOf';
import { restoreClock } from '../../../test/clockOverride';
import type { Plan } from '../../../schemas/plan';
import type { ImproveJob } from '../core/solve';

afterEach(() => { setAsOfYear(undefined); restoreClock(); });

/** A worker that records what it is sent and answers asynchronously; the first reply moves the
 *  clock past midnight into the next year. */
function fakeWorkers(n: number, sent: PoolMessage[]): PoolEndpoint[] {
  return Array.from({ length: n }, () => {
    let listener: ((r: PoolReply) => void) | undefined;
    return {
      post: (m) => {
        sent.push(m);
        if (sent.length === 1) vi.setSystemTime(new Date('2027-01-01T00:00:05'));
        const reply: PoolReply = m.kind === 'improve'
          ? { call: m.call, k: m.k, result: {} as never, seconds: 0 }
          : { call: m.call, outcome: {} as never };
        setTimeout(() => listener?.(reply), 0);
      },
      listen: (onReply) => { listener = onReply; return () => { listener = undefined; }; },
    };
  });
}

const plan = {} as Plan;
const jobs = Array.from({ length: 6 }, () => ({ windows: [], opts: {} }) as unknown as ImproveJob);

describe('improve pool protocol: one as-of year per run (2027 law-year plan, D1)', () => {
  it('a session year is sent with every message, even when the clock crosses midnight mid-run', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-31T23:59:58'));
    setAsOfYear(2026);
    const sent: PoolMessage[] = [];
    const runner = poolRunner(fakeWorkers(2, sent));
    await runner(plan, jobs);
    await runner.passes!(plan, {} as never);
    await runner.solve!(plan, {}, false);
    expect(new Date().getFullYear()).toBe(2027);
    expect(sent.map((m) => m.kind)).toEqual([...jobs.map(() => 'improve'), 'passes', 'solve']);
    expect(new Set(sent.map((m) => m.asOfYear))).toEqual(new Set([2026]));
  });

  it('without a session year (Node, tests) messages carry the caller\'s Date year', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2031-06-15T12:00:00Z'));
    const sent: PoolMessage[] = [];
    await poolRunner(fakeWorkers(1, sent)).passes!(plan, {} as never);
    expect(sent[0].asOfYear).toBe(2031);
  });
});
