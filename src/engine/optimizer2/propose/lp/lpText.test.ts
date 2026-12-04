import { beforeAll, describe, expect, it } from 'vitest';
import type { Highs } from 'highs';
import { LpBuilder } from './lpText';
import { loadHighs, setHighsLoader, solveLp } from './solve';
import { nodeHighsLoader } from './highsNode';

let highs: Highs;
beforeAll(async () => {
  setHighsLoader(nodeHighsLoader);
  highs = await loadHighs();
});

describe('LpBuilder', () => {
  it('merges duplicate terms, honours bounds, fixes and free variables', () => {
    const lp = new LpBuilder();
    lp.addVar('x', 0, 3);
    lp.addVar('y');
    lp.addVar('z', -Infinity, Infinity);
    lp.addVar('k');
    lp.fix('k', 2);
    lp.addRow('c1', [[1, 'x'], [0.5, 'y'], [0.5, 'y']], '<=', 4); // x + y <= 4
    lp.addRow('c2', [[1, 'x'], [3, 'y']], '<=', 6);
    lp.addRow('c3', [[1, 'z'], [-1, 'k']], '=', -5); // z = k - 5 = -3
    lp.setObjective('max', [[3, 'x'], [2, 'y'], [1, 'z']]);
    const r = solveLp(highs, lp.toLpText());
    expect(r.status).toBe('optimal');
    expect(lp.value(r.values, 'x')).toBeCloseTo(3, 9);
    expect(lp.value(r.values, 'y')).toBeCloseTo(1, 9);
    expect(lp.value(r.values, 'z')).toBeCloseTo(-3, 9);
    expect(r.objective! * lp.scale).toBeCloseTo(8, 9); // objective is reported in scaled units
  });

  it('emits binaries and solves the MIP', () => {
    const lp = new LpBuilder();
    for (const n of ['a', 'b', 'c']) lp.addBinary(n);
    lp.addRow('cap', [[2, 'a'], [3, 'b'], [4, 'c']], '<=', 5);
    lp.setObjective('max', [[3, 'a'], [4, 'b'], [6, 'c']]);
    const r = solveLp(highs, lp.toLpText());
    expect(r.numIntegers).toBe(3);
    expect(r.objective! * lp.scale).toBeCloseTo(7, 9); // a + b
    expect(lp.value(r.values, 'a') + lp.value(r.values, 'b')).toBe(2);
  });

  it('keeps coefficients exact through the text format', () => {
    const lp = new LpBuilder();
    lp.addVar('x');
    lp.addRow('c', [[1 / 27.4, 'x']], '=', 1234567.891 / 27.4);
    lp.setObjective('min', [[1, 'x']]);
    expect(lp.value(solveLp(highs, lp.toLpText()).values, 'x')).toBeCloseTo(1234567.891, 4);
  });

  it('wraps long expressions across lines', () => {
    const lp = new LpBuilder();
    const terms = Array.from({ length: 40 }, (_, i) => [1, lp.addVar(`v${i}`, 0, 1)] as const);
    lp.addRow('sum', terms, '<=', 10);
    lp.setObjective('max', terms);
    const text = lp.toLpText();
    expect(Math.max(...text.split('\n').map((l) => l.length))).toBeLessThan(200);
    expect(solveLp(highs, text).objective! * lp.scale).toBeCloseTo(10, 9);
  });

  it('scales money but not binaries: a big-M row behaves the same at any scale', () => {
    const build = (scale: number) => {
      const lp = new LpBuilder(scale);
      lp.addVar('m', 0, 5e6);
      lp.addBinary('z');
      lp.addRow('bigM', [[1, 'm'], [-1e7, 'z']], '<=', 2e5); // m ≤ 200K unless z
      lp.setObjective('max', [[1, 'm'], [-1e6, 'z']]); // opening z costs $1M, worth it: 5M − 1M > 200K
      const r = solveLp(highs, lp.toLpText());
      return [lp.value(r.values, 'm'), lp.value(r.values, 'z')];
    };
    expect(build(1)).toEqual([5e6, 1]);
    expect(build(1000)[0]).toBeCloseTo(5e6, 6);
    expect(build(1000)[1]).toBe(1);
  });

  it('rejects undeclared variables, bad names, duplicate rows and infeasible empty rows', () => {
    const lp = new LpBuilder();
    lp.addVar('x');
    expect(() => lp.addRow('r', [[1, 'nope']], '<=', 1)).toThrow(/undeclared/);
    expect(() => lp.addVar('bad name')).toThrow(/bad variable name/);
    lp.addRow('r', [[1, 'x']], '<=', 1);
    expect(() => lp.addRow('r', [[1, 'x']], '<=', 1)).toThrow(/duplicate/);
    lp.addRow('e', [[1, 'x'], [-1, 'x']], '>=', 1);
    lp.setObjective('max', [[1, 'x']]);
    expect(() => lp.toLpText()).toThrow(/infeasible/);
  });
});
