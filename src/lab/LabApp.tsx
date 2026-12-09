import { useEffect, useState } from 'react';
import { usePlanStore, useEnginePlan } from '../store/usePlanStore';
import { useOptimizerStore } from '../store/useOptimizerStore';
import { runOptimizer } from '../store/strategyActions';
import { resultStatus } from '../engine/strategy/savedPlan';
import { Seg } from './ui';
import { Timeline } from './Timeline';
import { Inspector } from './Inspector';
import { Household, Accounts, Assumptions } from './Sections';
import { usePlanChecks, type Selection } from './model';
import OptimizingLabel from '../components/OptimizingLabel';
import './lab.css';

type Look = 'terminal' | 'swiss' | 'soft';
type Mode = 'auto' | 'light' | 'dark';
const FONTS = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600;700&family=Archivo:wdth,wght@62..125,400..800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

const read = <T extends string>(k: string, fallback: T): T => { try { return (localStorage.getItem(k) as T) || fallback; } catch { return fallback; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

/** /lab: the redesigned Inputs screen, wired to the real store. Three looks share one structure. */
export default function LabApp() {
  const plan = usePlanStore((s) => s.plan);
  const flat = useEnginePlan();
  const checks = usePlanChecks(plan, flat);
  const [sel, setSel] = useState<Selection>(null);
  const [look, setLook] = useState<Look>(() => read('fireopt-lab-look', 'terminal'));
  const [mode, setMode] = useState<Mode>(() => read('fireopt-lab-mode', 'auto'));
  const [sysDark, setSysDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    if (document.getElementById('lx-fonts')) return;
    const l = document.createElement('link');
    l.id = 'lx-fonts'; l.rel = 'stylesheet'; l.href = FONTS;
    document.head.appendChild(l);
  }, []);
  useEffect(() => {
    const m = window.matchMedia('(prefers-color-scheme: dark)');
    const on = (e: MediaQueryListEvent) => setSysDark(e.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && sel) setSel(null); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [sel]);

  const effective = mode === 'auto' ? (sysDark ? 'dark' : 'light') : mode;
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const counts = { income: plan.incomeStreams.length, expense: plan.expenseStreams.length, events: (plan.lumpSumEvents ?? []).length };

  return (
    <div className="lx" data-look={look} data-mode={effective}>
      <header className="lx-top">
        <div className="lx-brand"><i>F</i>FireOpt <span className="lbl" style={{ marginLeft: 4 }}>lab</span></div>
        <nav className="lx-areas" aria-label="Areas">
          <a href="#/lab" aria-current="page">Plan</a>
          <span title="Next round">Strategy</span>
          <span title="Next round">Results</span>
        </nav>
        <span className="lx-sp" />
        <StatusChip />
        <div className="lx-look">
          <Seg label="Look" value={look} onChange={(v) => { setLook(v); write('fireopt-lab-look', v); }} options={[['terminal', 'Terminal'], ['swiss', 'Swiss'], ['soft', 'Soft']] as const} />
          <Seg label="Theme" value={mode} onChange={(v) => { setMode(v); write('fireopt-lab-mode', v); }} options={[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']] as const} />
        </div>
        <a className="lx-btn ghost sm" href="#/inputs">Current app</a>
      </header>

      <div className="lx-body">
        <nav className="lx-rail" aria-label="Plan sections">
          <a href="#household" onClick={go('household')}>Household</a>
          <a href="#timeline" onClick={go('timeline')}>Money in and out<span className="n">{counts.income + counts.expense + counts.events}</span></a>
          <a href="#accounts" onClick={go('accounts')}>Accounts</a>
          <a href="#assumptions" onClick={go('assumptions')}>Assumptions</a>
          <div className="group lbl">Review</div>
          <a href="#checks" onClick={(e) => { e.preventDefault(); setSel(null); }}>Plan checks{checks.warnings.length > 0 && <span className="w" />}<span className="n">{checks.warnings.length}</span></a>
          <a href="#coverage" onClick={(e) => { e.preventDefault(); setSel({ kind: 'coverage' }); }}>Field map</a>
        </nav>

        <main className="lx-main">
          <Household plan={plan} sel={sel} onSelect={setSel} />
          <section className="lx-panel" id="timeline" aria-labelledby="timeline-h">
            <div className="lx-ph"><h2 id="timeline-h">Money in and out</h2><span className="meta">Ages for {plan.personA.name || 'Person A'}{plan.personB ? `, ${plan.personB.name || 'Person B'} below` : ''} · select a bar to edit</span></div>
            <div className="lx-pb"><Timeline plan={plan} sel={sel} onSelect={setSel} /></div>
          </section>
          <Accounts plan={plan} sel={sel} onSelect={setSel} />
          <Assumptions plan={plan} />
        </main>

        {sel && <div className="lx-scrim" onClick={() => setSel(null)} />}
        <aside className="lx-insp" aria-label="Inspector" data-empty={sel ? 'false' : 'true'}>
          <Inspector plan={plan} sel={sel} checks={checks} onClose={() => setSel(null)} />
        </aside>
      </div>
    </div>
  );
}

/** One plan-status chip: the same states every page would show. */
function StatusChip() {
  const plan = usePlanStore((s) => s.plan);
  const pending = useOptimizerStore((s) => s.pendingPlan);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const status = resultStatus(plan);
  const manual = plan.strategy.active === 'manual';
  const run = async () => {
    setError(null); setProgress(0);
    try { await runOptimizer({ plan, onProgress: setProgress }); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setProgress(null); }
  };
  if (progress !== null) return <span className="lx-chip" data-s="running" aria-live="polite"><span className="dot" /><OptimizingLabel progress={progress} /></span>;
  if (error) return <button type="button" className="lx-chip" data-s="stale" onClick={run} title={error}><span className="dot" />Optimizer failed · Retry</button>;
  if (pending) return <a className="lx-chip" data-s="pending" href="#/dashboard"><span className="dot" />Result ready · Review</a>;
  if (manual) return <span className="lx-chip" data-s="manual"><span className="dot" />Your own strategy</span>;
  if (status === 'none') return <button type="button" className="lx-chip" data-s="none" onClick={run}><span className="dot" />Not optimized yet · Optimize</button>;
  if (status === 'stale') return <button type="button" className="lx-chip" data-s="stale" onClick={run}><span className="dot" />Inputs changed · Re-optimize</button>;
  return <span className="lx-chip" data-s="fresh"><span className="dot" />Up to date</span>;
}
