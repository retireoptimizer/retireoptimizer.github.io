/** Typed builder for linear / mixed-integer models, emitted as CPLEX LP text for HiGHS.
 *  Variables default to [0, ∞). Terms naming the same variable are merged. Constants belong on
 *  the right-hand side; callers move them there.
 *
 *  Scaling: every continuous variable is in the caller's units (dollars); the emitted model works
 *  in units of `scale` (default $1,000) so big-M rows stay within solver tolerances. Exact: row
 *  constants, bounds and binary coefficients are divided by `scale`; continuous coefficients are
 *  unchanged (rows are homogeneous in money). Read values back with `value()`. */

/** Default units of the emitted model: $1,000. */
export const LP_SCALE = 1000;

export type Terms = ReadonlyArray<readonly [coef: number, name: string]>;
export type RowOp = '<=' | '>=' | '=';

interface Row { name: string; terms: Map<string, number>; op: RowOp; rhs: number }

const NAME_RE = /^[A-Za-z_][A-Za-z0-9_.]*$/;

function num(n: number): string {
  if (!Number.isFinite(n)) throw new Error(`LP: non-finite coefficient ${n}`);
  return String(n);
}

function merge(terms: Terms): Map<string, number> {
  const m = new Map<string, number>();
  for (const [c, v] of terms) {
    if (c === 0) continue;
    m.set(v, (m.get(v) ?? 0) + c);
  }
  for (const [v, c] of m) if (c === 0) m.delete(v);
  return m;
}

export class LpBuilder {
  private readonly lo = new Map<string, number>();
  private readonly hi = new Map<string, number>();
  private readonly binaries = new Set<string>();
  private readonly rows: Row[] = [];
  private readonly rowNames = new Set<string>();
  private objective = new Map<string, number>();
  private sense: 'Maximize' | 'Minimize' = 'Maximize';

  readonly scale: number;

  constructor(scale = LP_SCALE) {
    this.scale = scale;
  }

  /** A solved column in caller units. */
  value(values: ReadonlyMap<string, number>, name: string): number {
    const v = values.get(name) ?? 0;
    return this.binaries.has(name) ? v : v * this.scale;
  }

  /** Declare a variable with bounds (default [0, ∞)). Re-declaring replaces the bounds. */
  addVar(name: string, lo = 0, hi = Infinity): string {
    if (!NAME_RE.test(name)) throw new Error(`LP: bad variable name ${name}`);
    if (lo > hi) throw new Error(`LP: ${name} bounds ${lo} > ${hi}`);
    this.lo.set(name, lo);
    this.hi.set(name, hi);
    return name;
  }

  addBinary(name: string): string {
    this.addVar(name, 0, 1);
    this.binaries.add(name);
    return name;
  }

  /** Fix a declared variable to a value. */
  fix(name: string, value: number): void {
    if (!this.lo.has(name)) throw new Error(`LP: fix of undeclared ${name}`);
    this.lo.set(name, value);
    this.hi.set(name, value);
  }

  has(name: string): boolean { return this.lo.has(name); }

  addRow(name: string, terms: Terms, op: RowOp, rhs: number): void {
    if (!NAME_RE.test(name)) throw new Error(`LP: bad row name ${name}`);
    if (this.rowNames.has(name)) throw new Error(`LP: duplicate row ${name}`);
    for (const [, v] of terms) if (!this.lo.has(v)) throw new Error(`LP: row ${name} uses undeclared ${v}`);
    this.rowNames.add(name);
    this.rows.push({ name, terms: merge(terms), op, rhs });
  }

  setObjective(sense: 'max' | 'min', terms: Terms): void {
    for (const [, v] of terms) if (!this.lo.has(v)) throw new Error(`LP: objective uses undeclared ${v}`);
    this.sense = sense === 'max' ? 'Maximize' : 'Minimize';
    this.objective = merge(terms);
  }

  get numVars(): number { return this.lo.size; }
  get numRows(): number { return this.rows.length; }
  /** Binaries still free (a fixed binary is emitted as a fixed column). */
  get numBinaries(): number { return [...this.binaries].filter((b) => this.lo.get(b) !== this.hi.get(b)).length; }
  get binaryNames(): string[] { return [...this.binaries]; }

  toLpText(): string {
    const out: string[] = [this.sense];
    const sc = (m: Map<string, number>) => {
      const o = new Map<string, number>();
      for (const [v, c] of m) o.set(v, this.binaries.has(v) ? c / this.scale : c);
      return o;
    };
    out.push(` obj: ${expr(sc(this.objective)) || '0 ' + firstVar(this.lo)}`);
    out.push('Subject To');
    for (const r of this.rows) {
      // A row whose terms all cancelled still has to be satisfiable by its constant.
      if (r.terms.size === 0) {
        const ok = r.op === '<=' ? 0 <= r.rhs + 1e-9 : r.op === '>=' ? 0 >= r.rhs - 1e-9 : Math.abs(r.rhs) <= 1e-9;
        if (!ok) throw new Error(`LP: empty row ${r.name} is infeasible (0 ${r.op} ${r.rhs})`);
        continue;
      }
      out.push(` ${r.name}: ${expr(sc(r.terms))} ${r.op} ${num(r.rhs / this.scale)}`);
    }
    out.push('Bounds');
    for (const [v, l] of this.lo) {
      const h = this.hi.get(v)!;
      if (this.binaries.has(v)) {
        if (l === h) out.push(` ${v} = ${num(l)}`); // fixed binary: a fixed (unscaled) column
        continue;
      }
      const l_ = l / this.scale, h_ = h / this.scale;
      if (l === h) out.push(` ${v} = ${num(l_)}`);
      else if (l === -Infinity && h === Infinity) out.push(` ${v} free`);
      else {
        const left = l === -Infinity ? '-inf' : num(l_);
        const right = h === Infinity ? 'inf' : num(h_);
        out.push(` ${left} <= ${v} <= ${right}`);
      }
    }
    const freeBin = [...this.binaries].filter((b) => this.lo.get(b) !== this.hi.get(b));
    if (freeBin.length > 0) {
      out.push('Binary');
      out.push(...chunk(freeBin, 10).map((c) => ' ' + c.join(' ')));
    }
    out.push('End', '');
    return out.join('\n');
  }
}

function expr(terms: Map<string, number>): string {
  const parts: string[] = [];
  let first = true;
  for (const [v, c] of terms) {
    const sign = c < 0 ? '-' : first ? '' : '+';
    parts.push(`${sign}${sign ? ' ' : ''}${num(Math.abs(c))} ${v}`);
    first = false;
  }
  // Break long expressions; LP readers cap line length.
  return chunk(parts, 8).map((c) => c.join(' ')).join('\n   ');
}

function firstVar(m: Map<string, number>): string {
  const v = m.keys().next().value;
  if (v === undefined) throw new Error('LP: model has no variables');
  return v;
}

function chunk<T>(xs: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
  return out;
}
