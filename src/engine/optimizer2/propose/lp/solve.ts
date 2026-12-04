/** HiGHS wrapper for the LP proposer (D7).
 *
 *  The solver module is never imported statically. A loader is registered once per runtime:
 *  the worker registers `browserHighsLoader` (`highsBrowser.ts`), Node tests register
 *  `nodeHighsLoader` (`highsNode.ts`). `loadHighs()` instantiates the Wasm on first use and
 *  caches it. `solveLp` is synchronous: it blocks until HiGHS finishes or hits the time limit,
 *  so it must run in the worker, never on the main thread.
 *
 *  Determinism: the Wasm build is single-threaded (the API rejects thread options), options are fixed (`DETERMINISTIC_OPTIONS`)
 *  and every call uses a fresh native model, so equal LP text gives equal results. */
import type { Highs } from 'highs';

export type { Highs };

export type HighsLoader = () => Promise<Highs>;

export type LpStatus = 'optimal' | 'infeasible' | 'unbounded' | 'time-limit' | 'node-limit' | 'error';

export interface LpSolveOptions {
  /** Wall-clock limit in seconds. Default 5 (spec §9 G4: each solve ≤ 5 s in Node). */
  timeLimitSec?: number;
  /** MIP relative gap at which HiGHS may stop. Default 1e-6. */
  mipRelGap?: number;
  /** Deterministic MIP stops (D11): branch-and-bound nodes in all, and nodes without a better incumbent.
   *  Either ends the solve with status 'node-limit'. Absent: only the wall-clock limit. */
  maxNodes?: number;
  maxStallNodes?: number;
  /** Re-solve the LP with the integers fixed at the MIP solution (vertex polish). Default on. */
  polish?: boolean;
  /** Starting solution by column name, in the model's (scaled) units — e.g. another solve's
   *  `values`. Columns it lacks start at 0. HiGHS checks it and uses it as the first incumbent. */
  start?: ReadonlyMap<string, number>;
}

export interface LpSolveResult {
  status: LpStatus;
  /** HiGHS `modelStatus` code (`highs.constants.modelStatus`). */
  modelStatus: number;
  /** Objective incl. constant offset; null when no feasible primal solution exists. */
  objective: number | null;
  /** Final MIP relative gap; null for a pure LP or without a solution. */
  mipGap: number | null;
  /** Branch-and-bound nodes; 0 for a pure LP. */
  nodes: number;
  /** MIP dual bound (model objective units); null for a pure LP or without one. */
  bound: number | null;
  /** Column values by name; empty when no feasible primal solution exists. */
  values: Map<string, number>;
  numCols: number;
  numRows: number;
  numIntegers: number;
  seconds: number;
}

export const DETERMINISTIC_OPTIONS = {
  output_flag: false,
  random_seed: 0,
  presolve: 'on',
} as const;

const DEFAULT_TIME_LIMIT_SEC = 5;
const DEFAULT_MIP_REL_GAP = 1e-6;

let loader: HighsLoader | null = null;
let pending: Promise<Highs> | null = null;

/** Register how this runtime loads HiGHS. Re-registering drops the cached instance. */
export function setHighsLoader(next: HighsLoader): void {
  loader = next;
  pending = null;
}

/** The cached HiGHS instance, loading it on first call. A failed load is not cached. */
export function loadHighs(): Promise<Highs> {
  if (!pending) {
    if (!loader) return Promise.reject(new Error('HiGHS loader not registered (setHighsLoader)'));
    pending = loader().catch((err: unknown) => {
      pending = null;
      throw err;
    });
  }
  return pending;
}

/** Solve a model given in CPLEX LP text format. Optimization outcomes (infeasible, time limit)
 *  are returned in `status`; only malformed input or a native failure throws. */
export function solveLp(highs: Highs, lpText: string, opts: LpSolveOptions = {}): LpSolveResult {
  const ms = highs.constants.modelStatus;
  return highs.withModel((model) => {
    model.readModel({ format: 'lp', data: lpText });
    model.options.set({
      ...DETERMINISTIC_OPTIONS,
      time_limit: opts.timeLimitSec ?? DEFAULT_TIME_LIMIT_SEC,
      mip_rel_gap: opts.mipRelGap ?? DEFAULT_MIP_REL_GAP,
      ...(opts.maxNodes != null ? { mip_max_nodes: opts.maxNodes } : {}),
      ...(opts.maxStallNodes != null ? { mip_max_stall_nodes: opts.maxStallNodes } : {}),
    });
    const { numCols, numRows } = model.getDimensions();
    if (opts.start) {
      const x = new Float64Array(numCols);
      for (let j = 0; j < numCols; j++) x[j] = opts.start.get(model.getColName(j)) ?? 0;
      model.setSolution({ colValue: x });
    }
    const numIntegers = model.getModel().integrality.reduce((n, t) => n + (t !== 0 ? 1 : 0), 0);
    const { modelStatus } = model.run();
    const feasible = () =>
      Number(model.info.get('primal_solution_status')) === highs.constants.solutionStatus.feasible;
    const hasPrimal = feasible();
    const isMip = numIntegers > 0;
    const mipGap = isMip && hasPrimal ? Number(model.info.get('mip_gap')) : null;
    const nodes = isMip ? Number(model.info.get('mip_node_count')) : 0;
    const bound = isMip ? Number(model.info.get('mip_dual_bound')) : null;

    // Polish: a MIP incumbent can come from a heuristic and leave convex rows slack within the
    // relative tolerance (dollars on a multi-million objective). Fix the integers and re-solve the
    // LP by simplex: same binaries, a vertex solution, every such row tight.
    let colValue = hasPrimal ? model.getSolution().colValue : null;
    let objective: number | null = hasPrimal ? model.getObjectiveValue() : null;
    if (isMip && hasPrimal && opts.polish !== false && colValue) {
      const integrality = model.getModel().integrality;
      for (let j = 0; j < numCols; j++) {
        if (integrality[j] !== 0) { const v = Math.round(colValue[j]); model.changeColBounds(j, v, v); }
      }
      model.clearIntegrality();
      model.run();
      if (feasible()) { colValue = model.getSolution().colValue; objective = model.getObjectiveValue(); }
    }
    const seconds = model.getRunTime();

    const values = new Map<string, number>();
    if (colValue) for (let j = 0; j < numCols; j++) values.set(model.getColName(j), colValue[j]);

    let status: LpStatus;
    if (modelStatus === ms.optimal) status = 'optimal';
    else if (modelStatus === ms.infeasible) status = 'infeasible';
    else if (modelStatus === ms.unbounded || modelStatus === ms.unboundedOrInfeasible) status = 'unbounded';
    else if (modelStatus === ms.timeLimit) status = 'time-limit';
    else if (modelStatus === ms.solutionLimit) status = 'node-limit';
    else status = 'error';

    return { status, modelStatus, objective, mipGap, nodes, bound, values, numCols, numRows, numIntegers, seconds };
  });
}
