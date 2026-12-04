import { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import type { ChartData, ChartOptions } from 'chart.js';
import { usePlanStore } from '../../store/usePlanStore';
import { applyCompared, compareRun } from '../../store/strategyActions';
import { getEngineWorker } from '../../engine/workerClient';
import { compareSchedules, headline, headlineDelta, type CompareYear, type ScheduleYear } from '../../engine/engineCompare';
import type { Engine, EngineResult } from '../../engine/optimizeEngine';
import type { Plan } from '../../schemas/plan';
import type { SavedPlan } from '../../schemas/savedPlan';
import type { VerifyResult } from '../../engine/__scorecard__/verifier/verify';
import { USER_GOALS } from '../../engine/recommender';
import { fmtFull, fmtPct } from '../../lib/format';
import { palette, fmtCompact } from '../charts/setup';

/** Dev / RC compare panel (redesign-plan §9.1, P6.2): runs v1 then v2 on the current plan and goal
 *  (the run Build Plan would make), shows both headlines, Δ, runtime, the verifier gap on demand,
 *  v2's certificate and both per-year schedules; "Apply v2" applies v2's result through
 *  `runOptimizer`. Rendered only when the engine switch is enabled (`engineSwitchEnabled`). */

interface EngineRun { result: EngineResult; seconds: number }
interface CompareState { plan: SavedPlan; input: Plan; v1: EngineRun; v2: EngineRun }
type VerifyState = 'running' | VerifyResult | { error: string };

const ENGINES: Engine[] = ['v1', 'v2'];
const secs = (s: number) => `${Math.round(s * 10) / 10} s`;
const signed = (n: number, fmt: (n: number) => string) => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n));
const VERDICT_COLOR = { better: 'var(--success, #1a8a5a)', worse: 'var(--color-danger, #c0392b)', equal: 'var(--text-muted)' };

const cell: React.CSSProperties = { padding: '4px 10px', borderBottom: '1px solid rgba(13,27,46,0.08)', textAlign: 'right', whiteSpace: 'nowrap' };
const headCell: React.CSSProperties = { ...cell, fontWeight: 700, color: 'var(--text-secondary)', fontSize: 11 };
const labelCell: React.CSSProperties = { ...cell, textAlign: 'left', color: 'var(--text-secondary)' };

export default function EngineComparePanel() {
  const plan = usePlanStore((s) => s.plan);
  const [cmp, setCmp] = useState<CompareState | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [verify, setVerify] = useState<Partial<Record<Engine, VerifyState>>>({});
  const [applied, setApplied] = useState(false);

  const goal = plan.strategy.optimizer.goal;
  const stale = cmp != null && cmp.plan !== plan;

  const runBoth = async () => {
    setBusy(true);
    setVerify({});
    setApplied(false);
    try {
      const runs: Partial<Record<Engine, EngineRun>> = {};
      let input: Plan | undefined;
      for (const engine of ENGINES) {
        const r = await compareRun(plan, engine, (f) => setStatus(`Running ${engine}… ${Math.round(f * 100)}%`));
        runs[engine] = { result: r.result, seconds: r.seconds };
        input = r.input;
      }
      setCmp({ plan, input: input!, v1: runs.v1!, v2: runs.v2! });
      setStatus(null);
    } catch (err) {
      setStatus(`Failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(false);
    }
  };

  const runVerify = async (engine: Engine) => {
    if (!cmp) return;
    setVerify((v) => ({ ...v, [engine]: 'running' }));
    try {
      const r = await getEngineWorker().verify(cmp.input, cmp[engine].result);
      setVerify((v) => ({ ...v, [engine]: r }));
    } catch (err) {
      setVerify((v) => ({ ...v, [engine]: { error: err instanceof Error ? err.message : String(err) } }));
    }
  };

  const applyV2 = async () => {
    if (!cmp || stale) return;
    setBusy(true);
    try {
      await applyCompared(cmp.plan, cmp.v2.result);
      setApplied(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="engine-compare" style={{ border: '1px dashed var(--gold)', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-secondary)' }}>Engine compare (dev)</strong>
        <span style={{ color: 'var(--text-muted)' }}>{USER_GOALS[goal].label}</span>
        <button className="btn" onClick={runBoth} disabled={busy}>Run v1 and v2</button>
        {cmp && (
          <button className="btn btn-gold" onClick={applyV2} disabled={busy || stale || applied}
            title={stale ? 'The plan changed since this comparison; run it again.' : 'Apply the v2 result through the normal optimizer path.'}>
            {applied ? 'v2 applied' : 'Apply v2'}
          </button>
        )}
        {status && <span style={{ color: 'var(--text-muted)' }}>{status}</span>}
        {stale && !applied && <span style={{ color: 'var(--warning)' }}>Plan changed since this comparison.</span>}
      </div>
      {cmp && <CompareBody cmp={cmp} verify={verify} onVerify={runVerify} />}
    </div>
  );
}

function CompareBody({ cmp, verify, onVerify }: { cmp: CompareState; verify: Partial<Record<Engine, VerifyState>>; onVerify: (e: Engine) => void }) {
  const goal = cmp.plan.strategy.optimizer.goal;
  const h = { v1: headline(goal, cmp.v1.result), v2: headline(goal, cmp.v2.result) };
  const d = headlineDelta(goal, cmp.v1.result, cmp.v2.result);
  const fmtHead = (n: number) => (h.v1.unit === 'age' ? `age ${n}` : fmtFull(n));
  const cert = cmp.v2.result.certificate;
  const years = compareSchedules(cmp.v1.result, cmp.v2.result);

  const verifyCell = (engine: Engine) => {
    const v = verify[engine];
    if (!v) return <button className="btn" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => onVerify(engine)}>Verify</button>;
    if (v === 'running') return <span style={{ color: 'var(--text-muted)' }}>verifying…</span>;
    if ('error' in v) return <span style={{ color: 'var(--color-danger, #c0392b)' }}>{v.error}</span>;
    return <span title={`floor margin ${fmtFull(v.floorMargin)}; inversions ${v.inversionsBefore} → ${v.inversionsAfter}${v.boundary ? `; boundary ${v.boundary.feasible ? 'open' : 'closed'} at ${v.boundary.probe}` : ''}`}>
      {fmtFull(v.gap)} ({fmtPct(v.gapPct / 100, 3)})
    </span>;
  };

  return (
    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums' }}>
          <thead>
            <tr><th style={{ ...headCell, textAlign: 'left' }} /><th style={headCell}>v1</th><th style={headCell}>v2</th><th style={headCell}>v2 − v1</th></tr>
          </thead>
          <tbody>
            <tr>
              <td style={labelCell}>{goal === 'max-end-balance' ? 'End balance (after tax)' : goal === 'max-sustainable-spending' ? 'Annual spending' : 'Retirement age'}</td>
              <td style={cell}>{fmtHead(h.v1.value)}</td><td style={cell}>{fmtHead(h.v2.value)}</td>
              <td style={{ ...cell, color: VERDICT_COLOR[d.verdict], fontWeight: 700 }}>
                {h.v1.unit === 'age' ? signed(d.value, (n) => `${n} yr`) : signed(d.value, fmtFull)} · {d.verdict}
              </td>
            </tr>
            {goal !== 'max-end-balance' && (
              <tr>
                <td style={labelCell}>End balance (after tax)</td>
                <td style={cell}>{fmtFull(h.v1.endBalance)}</td><td style={cell}>{fmtFull(h.v2.endBalance)}</td>
                <td style={cell}>{signed(d.endBalance, fmtFull)}</td>
              </tr>
            )}
            <tr>
              <td style={labelCell}>Runtime</td>
              <td style={cell}>{secs(cmp.v1.seconds)}</td><td style={cell}>{secs(cmp.v2.seconds)}</td>
              <td style={cell}>{Math.round((cmp.v2.seconds / cmp.v1.seconds) * 100) / 100}×</td>
            </tr>
            <tr>
              <td style={labelCell}>Evaluations</td>
              <td style={cell}>{cmp.v1.result.evaluations.toLocaleString()}</td><td style={cell}>{cmp.v2.result.evaluations.toLocaleString()}</td><td style={cell} />
            </tr>
            <tr>
              <td style={labelCell}>Engine reported</td>
              <td style={cell}>{cmp.v1.result.engine}</td><td style={cell}>{cmp.v2.result.engine}</td><td style={cell} />
            </tr>
            <tr>
              <td style={labelCell} title="Independent verifier (scorecard): best contract-clean policy it finds minus the result. Slow (tens of seconds).">Verifier gap</td>
              <td style={cell}>{verifyCell('v1')}</td><td style={cell}>{verifyCell('v2')}</td><td style={cell} />
            </tr>
            <tr>
              <td style={labelCell}>Certificate (v2)</td>
              <td style={{ ...cell, textAlign: 'left', color: 'var(--text-muted)' }} colSpan={3}>
                {cert
                  ? `LP bound ${cert.lpBound != null ? fmtFull(cert.lpBound) : '—'} · gap bound ${fmtFull(cert.gapBound)} · inversions ${cert.inversions} · floor margin ${fmtFull(cert.floorMargin)} · seed spread ${fmtFull(cert.seedSpread)}`
                  : '—'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <ScheduleChart years={years} />
      <details>
        <summary style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}>Per-year schedules (today's $)</summary>
        <ScheduleTable years={years} />
      </details>
    </div>
  );
}

function ScheduleChart({ years }: { years: CompareYear[] }) {
  const labels = years.map((y) => y.ageA);
  const series = (key: 'v1' | 'v2', f: (s: ScheduleYear) => number) => years.map((y) => (y[key] ? f(y[key]!) : null));
  const data: ChartData<'bar' | 'line', (number | null)[], number> = {
    labels,
    datasets: [
      { type: 'bar', label: 'v1 conversion', data: series('v1', (s) => s.conversion), backgroundColor: palette.slate, stack: 'v1' },
      { type: 'bar', label: 'v2 conversion', data: series('v2', (s) => s.conversion), backgroundColor: palette.gold, stack: 'v2' },
      { type: 'line', label: 'v1 pre-tax draw', data: series('v1', (s) => s.pretax), borderColor: palette.slate, borderDash: [4, 3], pointRadius: 0, borderWidth: 1.5 },
      { type: 'line', label: 'v2 pre-tax draw', data: series('v2', (s) => s.pretax), borderColor: palette.warning, pointRadius: 0, borderWidth: 1.5 },
    ],
  };
  const options: ChartOptions<'bar' | 'line'> = {
    responsive: true, maintainAspectRatio: false, animation: false,
    plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }, tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${fmtFull(Number(c.raw ?? 0))}` } } },
    scales: { x: { title: { display: true, text: 'Age (person A)' } }, y: { ticks: { callback: (v) => fmtCompact(Number(v)) } } },
  };
  return <div style={{ height: 200 }}><Bar data={data as ChartData<'bar'>} options={options as ChartOptions<'bar'>} /></div>;
}

function ScheduleTable({ years }: { years: CompareYear[] }) {
  const cols: Array<[string, (s: ScheduleYear) => string]> = [
    ['Pre-tax', (s) => fmtFull(s.pretax)], ['Roth', (s) => fmtFull(s.roth)], ['Taxable', (s) => fmtFull(s.taxable)],
    ['Conv.', (s) => fmtFull(s.conversion)], ['Fed / state', (s) => `${fmtPct(s.fedMarginal, 0)} / ${fmtPct(s.stateMarginal, 1)}`],
  ];
  const side = (s: ScheduleYear | undefined) => cols.map(([k, f]) => <td key={k} style={cell}>{s ? f(s) : '—'}</td>);
  return (
    <div style={{ overflowX: 'auto', maxHeight: 360, overflowY: 'auto', marginTop: 6 }}>
      <table style={{ borderCollapse: 'collapse', fontVariantNumeric: 'tabular-nums', fontSize: 11 }}>
        <thead>
          <tr><th style={headCell} />{ENGINES.map((e) => <th key={e} style={{ ...headCell, textAlign: 'center' }} colSpan={cols.length}>{e}</th>)}</tr>
          <tr><th style={headCell}>Age</th>{ENGINES.flatMap((e) => cols.map(([k]) => <th key={e + k} style={headCell}>{k}</th>))}</tr>
        </thead>
        <tbody>
          {years.map((y) => (
            <tr key={y.year}><td style={labelCell}>{y.ageA}</td>{side(y.v1)}{side(y.v2)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
