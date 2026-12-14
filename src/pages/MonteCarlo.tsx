import { useState, useMemo, useEffect } from 'react';
import { usePlanStore, useProjection } from '../store/usePlanStore';
import { useOptimizerStore } from '../store/useOptimizerStore';
import { useWhatIfStore, applyWhatIf } from '../store/useWhatIfStore';
import { getEngineWorker } from '../engine/workerClient';
import MonteCarloFan from '../components/charts/MonteCarloFan';
import HistoricalCohortChart from '../components/charts/HistoricalCohortChart';
import StressScenarioModal from '../components/StressScenarioModal';
import { fmtM, fmtK, fmtPct } from '../lib/format';

import { generateInsights, insightsForSurface } from '../engine/explain';
import InsightCard from '../components/InsightCard';
import OptimizerBadge from '../components/OptimizerBadge';
import { useOptimizerApplied } from '../hooks/useOptimizerApplied';
import { enginePlan } from '../engine/strategy/savedPlan';
import { canonicalStringify } from '../engine/strategy/optimizerInput';
import LearnMoreModal from '../components/LearnMoreModal';
import { MC_SIMULATE_HELP, type HelpTopic } from '../components/learnMoreTopics';
import { planWithoutLadder, resolveTipsLadder } from '../engine/tipsLadder';
import { loadEquityPct, saveEquityPct } from '../lib/mcPrefs';
import StalePlanBanner from '../components/StalePlanBanner';
import { asOfYear } from '../engine/asOf';

interface RiskBand {
  label: string;
  body: string;
  tone: 'success' | 'good' | 'warning' | 'danger';
}

function riskBandFor(successRate: number): RiskBand {
  if (successRate >= 0.95) return { label: 'Robust', tone: 'success', body: 'Plan funds in nearly every market scenario.' };
  if (successRate >= 0.90) return { label: 'Healthy', tone: 'good', body: 'Solid funding probability across realistic markets.' };
  if (successRate >= 0.75) return { label: 'Watch', tone: 'warning', body: 'Meaningful failure tail — review sequence risk and spending.' };
  if (successRate >= 0.50) return { label: 'Strained', tone: 'warning', body: 'A significant share of trials run out before plan-to age.' };
  return { label: 'At risk', tone: 'danger', body: 'Most adverse trials deplete the portfolio — plan needs adjustment.' };
}

/** Subtle inline help trigger placed beside a step heading. */
function LearnMoreLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent', border: 'none', padding: 0, cursor: 'pointer',
        fontSize: 11, color: 'var(--text-muted)', textDecoration: 'underline',
        textUnderlineOffset: 2, whiteSpace: 'nowrap',
      }}
    >
      ⓘ Learn more
    </button>
  );
}

const bandColor = (t: RiskBand['tone']): string => {
  if (t === 'success') return 'var(--success)';
  if (t === 'good') return 'var(--success)';
  if (t === 'warning') return 'var(--warning)';
  return 'var(--danger)';
};

export default function MonteCarlo() {
  const plan = usePlanStore((s) => s.plan);
  const whatIf = useWhatIfStore();
  const pendingPlan = useOptimizerStore((s) => s.pendingPlan);
  const mcResult = useOptimizerStore((s) => s.mcResult);
  const setMcResult = useOptimizerStore((s) => s.setMcResult);
  const mcHistoricalResult = useOptimizerStore((s) => s.mcHistoricalResult);
  const setMcHistoricalResult = useOptimizerStore((s) => s.setMcHistoricalResult);
  const mcTrials = useOptimizerStore((s) => s.mcTrials);
  const setMcTrials = useOptimizerStore((s) => s.setMcTrials);
  const mcDirty = useOptimizerStore((s) => s.mcDirty);
  const setMcDirty = useOptimizerStore((s) => s.setMcDirty);
  const clearMcResults = useOptimizerStore((s) => s.clearMcResults);
  const mcPlanKey = useOptimizerStore((s) => s.mcPlanKey);
  const setMcPlanKey = useOptimizerStore((s) => s.setMcPlanKey);
  const displayMode = usePlanStore((s) => s.displayMode);
  const optimizerAppliedState = useOptimizerApplied();

  // Unified analysed plan: what-if overrides applied on top of any pending optimizer plan.
  const mcBase = useMemo(
    () => applyWhatIf(pendingPlan ?? plan, whatIf),
    [pendingPlan, plan, whatIf],
  );

  const real = displayMode === 'real';
  const proj = useProjection(mcBase);

  const [equityPct, setEquityPct] = useState(loadEquityPct);
  // trials and dirty live in the store so they survive navigation; expose local aliases for brevity.
  const trials = mcTrials;
  const setTrials = setMcTrials;
  const result = mcResult;
  const setResult = setMcResult;
  const historicalResult = mcHistoricalResult;
  const setHistoricalResult = setMcHistoricalResult;
  const dirty = mcDirty;
  const setDirty = setMcDirty;
  const [running, setRunning] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<number | null>(null);
  const [detailScenario, setDetailScenario] = useState<number | null>(null);
  const [runningHistorical, setRunningHistorical] = useState(false);
  // Fixed seed — deterministic results across re-runs.
  const seed = 42;
  const [helpTopic, setHelpTopic] = useState<HelpTopic | null>(null);

  // Track the plan fingerprint. On mount: if results exist but the stored key differs from the
  // current plan (user changed inputs on another page), clear before the user sees stale numbers.
  // While mounted: if the key changes reactively (What-If slider or equity % changes on this page),
  // clear immediately and mark dirty so the user knows to re-run.
  // The key covers everything the simulation reads, strategy included, so a new strategy clears old results.
  const mcFlat = useMemo(() => enginePlan(mcBase), [mcBase]);
  const planKey = useMemo(() => canonicalStringify(mcFlat), [mcFlat]);
  useEffect(() => {
    if (mcResult && mcPlanKey !== null && mcPlanKey !== planKey) {
      clearMcResults();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // mount-only: catch cross-page changes by comparing stored key vs current key

  useEffect(() => {
    if (mcPlanKey !== null && mcPlanKey !== planKey) {
      clearMcResults();
    }
  }, [planKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async () => {
    setRunning(true);
    setDirty(false);
    try {
      const worker = getEngineWorker();
      const mc = await worker.monteCarlo(mcFlat, { trials, model: 'historical', equityPct: equityPct / 100, seed });
      setResult(mc);
      setMcPlanKey(planKey);
    } finally {
      setRunning(false);
    }
  };

  // TB-3: the same simulation with the ladder's money left in its accounts. Kept with the result it was
  // computed for, so any new run (or a plan change, which clears the result) hides a stale comparison.
  const [ladderCompare, setLadderCompare] = useState<{ for: NonNullable<typeof result>; without: NonNullable<typeof result> } | null>(null);
  const [comparingLadder, setComparingLadder] = useState(false);
  const [compareFailed, setCompareFailed] = useState(false);
  const ladderFree = useMemo(() => planWithoutLadder(mcFlat, asOfYear()), [mcFlat]);
  const compareLadder = async () => {
    if (!result || !ladderFree) return;
    setComparingLadder(true);
    setCompareFailed(false);
    try {
      const without = await getEngineWorker().monteCarlo(ladderFree, { trials, model: 'historical', equityPct: equityPct / 100, seed });
      setLadderCompare({ for: result, without });
    } catch {
      // A worker error must not become an unhandled rejection; say so and let the user retry.
      setCompareFailed(true);
    } finally {
      setComparingLadder(false);
    }
  };

  const runHistorical = async () => {
    setRunningHistorical(true);
    try {
      const worker = getEngineWorker();
      const sweep = await worker.historicalSweep(mcFlat, { equityPct: equityPct / 100 });
      setHistoricalResult(sweep);
    } finally {
      setRunningHistorical(false);
    }
  };

  const mixLabel = `${equityPct}/${100 - equityPct}`;

  const successColor = (rate: number) => rate >= 0.9 ? 'var(--success)' : rate >= 0.75 ? 'var(--warning)' : 'var(--danger)';

  const band = result ? riskBandFor(result.successRate) : null;
  const insights = result ? insightsForSurface(generateInsights(enginePlan(plan), proj, result), 'mc') : [];

  const samplingRange = result
    ? (1.96 * Math.sqrt(result.successRate * (1 - result.successRate) / result.trials) * 100).toFixed(1)
    : null;

  return (
    <div className="page">
      <StalePlanBanner />
      <div className="page-header">
        <div className="page-header-inner">
          <div>
            <div className="page-eyebrow">Analysis</div>
            <div className="page-title">Monte Carlo Simulation</div>
            <div className="page-subtitle">Stochastic returns · probability of success across thousands of market scenarios</div>
          </div>
        </div>
      </div>
      <div className="page-body">

        <div className="panel" style={{ marginBottom: 16 }}>
          <div className="panel-body" style={{ padding: 0 }}>
            <div style={{ padding: '12px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Simulate</span>
                <LearnMoreLink onClick={() => setHelpTopic(MC_SIMULATE_HELP)} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Equity %</label>
                  <input
                    type="number"
                    value={equityPct}
                    min={0} max={100} step={5}
                    onChange={(e) => { const v = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0)); setEquityPct(v); saveEquityPct(v); setDirty(true); }}
                    style={{ width: 60 }}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Bond %</label>
                  <input type="text" value={`${100 - equityPct}`} readOnly style={{ width: 60, background: 'var(--surface-2)', color: 'var(--text-muted)' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Trials</label>
                  <input
                    type="number"
                    value={trials}
                    min={50} max={20000} step={50}
                    onChange={(e) => { setTrials(Math.min(20000, parseInt(e.target.value, 10) || 5000)); setDirty(true); }}
                    style={{ width: 72 }}
                  />
                </div>
              </div>

              {resolveTipsLadder(mcFlat.portfolio, asOfYear()) !== null && (
                <div className="plan-warning info" style={{ marginBottom: 12 }}>
                  Your TIPS ladder pays the same real amounts in every market scenario, so the years it funds don't depend on returns. That is where its value shows up here. Because it stands in for bonds, consider raising Equity % for the rest of your portfolio.
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-gold" onClick={run} disabled={running}>
                  {running ? 'Running…' : '▶ Run Simulation'}
                </button>
                {whatIf.active && (
                  <span className="badge badge-warning" style={{ whiteSpace: 'nowrap' }}>What-if overrides active</span>
                )}
                <OptimizerBadge state={optimizerAppliedState} />
              </div>
            </div>

            <div style={{ padding: '8px 18px 10px', borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Results here usually look better than the Dashboard's Fully Funded check, which grows your money at one cautious fixed return every year. This page replays real market history from 1928 to 2023 at your {mixLabel} stock and bond mix.{' '}
              <LearnMoreLink onClick={() => setHelpTopic(MC_SIMULATE_HELP)} />
            </div>
          </div>
        </div>

        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-label">Probability of Success</div>
            <div className="metric-value" style={{ color: result ? successColor(result.successRate) : undefined }}>
              {result ? fmtPct(result.successRate, 0) : '—'}
            </div>
            <div className="metric-sub">
              {result
                ? (
                  <>
                    {samplingRange && <span>±{samplingRange} pts sampling range · </span>}
                    <span>{result.trials} trials · {Math.round(result.equityPct * 100)}/{100 - Math.round(result.equityPct * 100)}</span>
                  </>
                )
                : 'Configure inputs and run'
              }
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Median Final Portfolio</div>
            <div className="metric-value">{result ? fmtM(real ? result.medianEndBalance : result.medianEndBalanceNominal) : '—'}</div>
            <div className="metric-sub">50th percentile ({real ? "today's $" : 'nominal $'})</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">10th Percentile Outcome</div>
            <div className="metric-value">{result ? fmtM(real ? result.p10EndBalance : result.p10EndBalanceNominal) : '—'}</div>
            <div className="metric-sub">Adverse scenario ({real ? "today's $" : 'nominal $'})</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">90th Percentile Outcome</div>
            <div className="metric-value">{result ? fmtM(real ? result.p90EndBalance : result.p90EndBalanceNominal) : '—'}</div>
            <div className="metric-sub">Favorable scenario ({real ? "today's $" : 'nominal $'})</div>
          </div>
        </div>

        {result && !dirty && ladderFree && (
          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="panel-body" style={{ padding: '12px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>With vs without your TIPS ladder</span>
                {ladderCompare?.for !== result && (
                  <button className="btn" onClick={compareLadder} disabled={comparingLadder || running}>
                    {comparingLadder ? 'Running…' : 'Compare'}
                  </button>
                )}
              </div>
              <div className="helper-text" style={{ marginTop: 4 }}>
                Runs the same {trials.toLocaleString()} market histories with the ladder's money left in its accounts at your {mixLabel} mix.
              </div>
              {compareFailed && <div className="plan-warning error" role="alert" style={{ marginTop: 6 }}>The comparison could not be run. Try Compare again.</div>}
              {ladderCompare?.for === result && (
                <table style={{ marginTop: 8, fontSize: 12, borderCollapse: 'collapse' }} aria-label="With vs without the TIPS ladder">
                  <thead>
                    <tr style={{ color: 'var(--text-muted)', textAlign: 'right' }}>
                      <th style={{ textAlign: 'left', padding: '2px 14px 2px 0', fontWeight: 500 }}></th>
                      <th style={{ padding: '2px 14px', fontWeight: 500 }}>Chance of success</th>
                      <th style={{ padding: '2px 0 2px 14px', fontWeight: 500 }}>10th percentile end ({real ? "today's $" : 'nominal $'})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {([['With the ladder', result], ['Money left in accounts', ladderCompare.without]] as const).map(([name, r]) => (
                      <tr key={name} style={{ textAlign: 'right' }}>
                        <td style={{ textAlign: 'left', padding: '2px 14px 2px 0', color: 'var(--text-secondary)' }}>{name}</td>
                        <td style={{ padding: '2px 14px', fontWeight: 600 }}>{fmtPct(r.successRate, 0)}</td>
                        <td style={{ padding: '2px 0 2px 14px', fontWeight: 600 }}>{fmtM(real ? r.p10EndBalance : r.p10EndBalanceNominal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        <div style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Historical worst-case cohorts</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>Click a card to overlay on chart</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
          {result ? result.stressScenarios.map((s, idx) => {
            const isSelected = selectedScenario === idx;
            const accentColor = s.successRate === 0 ? '#c0392b' : s.successRate < 1 ? '#e67e22' : 'var(--success)';
            return (
              <div
                key={s.name}
                className={`stress-card${isSelected ? ' selected' : ''}`}
                onClick={() => setSelectedScenario(isSelected ? null : idx)}
                style={{ borderLeft: `4px solid ${accentColor}`, borderColor: isSelected ? accentColor : undefined }}
              >
                <div className="stress-card-body">
                  <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.3, marginBottom: 2 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, lineHeight: 1.3 }}>
                    {s.description}
                    {s.coverageEndAge !== undefined && <span style={{ color: 'var(--warning)', marginLeft: 4 }}>· data ends age {s.coverageEndAge}</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Success</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: accentColor }}>{fmtPct(s.successRate, 0)}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>End balance</div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{fmtM(real ? s.medianEnd : s.medianEndNominal)}</div>
                    </div>
                  </div>
                </div>
                <div
                  className="stress-card-footer"
                  onClick={(e) => { e.stopPropagation(); setDetailScenario(idx); }}
                >
                  <span>{isSelected ? '▶ Overlaid on chart' : 'Click to overlay'}</span>
                  <span>View details →</span>
                </div>
              </div>
            );
          }) : [1966, 1973, 2000, 1929].map((yr) => (
            <div key={yr} className="stress-card" style={{ borderLeft: '4px solid var(--border)', opacity: 0.4, pointerEvents: 'none' }}>
              <div className="stress-card-body">
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Retire into {yr}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-muted)' }}>—</div>
              </div>
              <div className="stress-card-footer"><span>Run simulation</span></div>
            </div>
          ))}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title"><div className="panel-title-dot"></div>Portfolio Distribution{result ? ` — ${result.trials} Simulations` : ''}</div>
            <span className={`badge ${dirty ? 'badge-warning' : result ? 'badge-success' : 'badge-neutral'}`}>
              {running ? 'Running' : dirty ? 'Inputs changed' : result ? 'Complete' : 'Idle'}
            </span>
          </div>
          <div className="panel-body">
            {band && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', marginBottom: 14, borderRadius: 8, background: 'rgba(13,27,46,0.04)', borderLeft: `4px solid ${bandColor(band.tone)}` }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: bandColor(band.tone), textTransform: 'uppercase', letterSpacing: '1px' }}>{band.label}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{band.body}</span>
              </div>
            )}
            {result ? (
              <MonteCarloFan mc={real ? result : {
                ...result,
                p10: result.p10Nominal, p25: result.p25Nominal, p50: result.p50Nominal,
                p75: result.p75Nominal, p90: result.p90Nominal,
              }} height={320} overlay={selectedScenario !== null ? {
                label: result.stressScenarios[selectedScenario].name,
                data: real
                  ? result.stressScenarios[selectedScenario].portfolioByAge
                  : result.stressScenarios[selectedScenario].portfolioByAgeNominal,
                color: result.stressScenarios[selectedScenario].successRate === 0 ? '#c0392b' : '#e67e22',
              } : undefined} />
            ) : (
              <div style={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', background: 'rgba(13,27,46,0.03)', borderRadius: 8 }}>
                Run a simulation to see the percentile fan chart
              </div>
            )}
            {insights.length > 0 && (
              <div style={{ marginTop: 16 }}>
                {insights.map((i) => <InsightCard key={i.id} insight={i} />)}
              </div>
            )}
          </div>
        </div>

        {/* ── Historical Sequence Analysis ────────────────────────── */}
        <div className="panel" style={{ marginTop: 16 }}>
          <div className="panel-header">
            <div className="panel-title"><div className="panel-title-dot"></div>Historical Sequence Analysis</div>
            <span className={`badge ${historicalResult ? 'badge-success' : 'badge-neutral'}`}>
              {runningHistorical ? 'Running' : historicalResult ? `${historicalResult.fullCoverageCount} cohorts` : 'Idle'}
            </span>
          </div>
          <div className="panel-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', flex: 1, lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--text-secondary)' }}>Historical sequence analysis</strong> — runs your plan through every actual retirement cohort from 1928 to 2023 in order, using real sequential returns and CPI with no sampling or randomization.
                Someone who retired in 1966 gets the actual 1966–2000 return sequence, including all 16 years of stagflation intact.
                The historical success rate is the share of full-coverage cohorts that did not run out of money.
                More conservative than bootstrap for long retirements; red lines on the chart are the cohorts that failed.
              </div>
              <button className="btn btn-gold" onClick={runHistorical} disabled={runningHistorical || running}>
                {runningHistorical ? 'Running…' : '▶ Run Historical Sequences'}
              </button>
            </div>

            {historicalResult && (() => {
              const hr = historicalResult;
              const failed = hr.cohorts.filter((c) => c.fullCoverage && !c.survived);
              const worst = hr.cohorts.filter((c) => c.fullCoverage).sort((a, b) => a.endBalanceReal - b.endBalanceReal)[0];
              const hColor = hr.historicalSuccessRate >= 0.95 ? 'var(--success)' : hr.historicalSuccessRate >= 0.80 ? 'var(--warning)' : 'var(--danger)';
              return (
                <>
                  <div className="metrics-grid" style={{ marginBottom: 16 }}>
                    <div className="metric-card">
                      <div className="metric-label">Historical Success Rate</div>
                      <div className="metric-value" style={{ color: hColor }}>{fmtPct(hr.historicalSuccessRate, 0)}</div>
                      <div className="metric-sub">Full-coverage cohorts only</div>
                    </div>
                    <div className="metric-card">
                      <div className="metric-label">Cohorts Tested</div>
                      <div className="metric-value">{hr.fullCoverageCount}</div>
                      <div className="metric-sub">Full retirement window covered</div>
                    </div>
                    <div className="metric-card">
                      <div className="metric-label">Failed Cohorts</div>
                      <div className="metric-value" style={{ color: failed.length > 0 ? 'var(--danger)' : 'var(--success)' }}>{failed.length}</div>
                      <div className="metric-sub">{failed.length > 0 ? failed.map((c) => c.startYear).join(', ') : 'All survived'}</div>
                    </div>
                    <div className="metric-card">
                      <div className="metric-label">Worst Cohort End Balance</div>
                      <div className="metric-value">{worst ? fmtK(worst.endBalanceReal) : '—'}</div>
                      <div className="metric-sub">{worst ? `Retire ${worst.startYear} · today's $` : ''}</div>
                    </div>
                  </div>

                  {/* Survival timeline */}
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 5, display: 'flex', gap: 12 }}>
                      <span>Retirement start year</span>
                      <span style={{ color: '#1a8a5a' }}>■ Survived</span>
                      <span style={{ color: '#c0392b' }}>■ Failed</span>
                      <span style={{ color: 'rgba(13,27,46,0.2)' }}>■ Partial data</span>
                    </div>
                    <div style={{ display: 'flex', gap: 1 }}>
                      {hr.cohorts.map((c) => (
                        <div
                          key={c.startYear}
                          title={`Retire ${c.startYear}: ${!c.fullCoverage ? 'Partial data' : c.survived ? '✓ Survived' : '✗ Failed'}`}
                          style={{
                            width: 7, minWidth: 7, height: 20, borderRadius: 2, cursor: 'default',
                            background: !c.fullCoverage ? 'rgba(13,27,46,0.12)' : c.survived ? '#1a8a5a' : '#c0392b',
                          }}
                        />
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 1, marginTop: 2 }}>
                      {hr.cohorts.map((c) => (
                        <div key={c.startYear} style={{ width: 7, minWidth: 7, textAlign: 'center', fontSize: 8, color: 'var(--text-muted)', lineHeight: 1 }}>
                          {c.startYear % 10 === 0 ? String(c.startYear).slice(2) : ''}
                        </div>
                      ))}
                    </div>
                  </div>

                  <HistoricalCohortChart result={hr} height={300} />
                </>
              );
            })()}

            {!historicalResult && (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', background: 'rgba(13,27,46,0.03)', borderRadius: 8 }}>
                Run historical sequences to see all {`1928–2023`} cohorts plotted against your plan
              </div>
            )}
          </div>
        </div>

      </div>

      {detailScenario !== null && result && (
        <StressScenarioModal
          s={result.stressScenarios[detailScenario]}
          real={real}
          onClose={() => setDetailScenario(null)}
        />
      )}

      {helpTopic && (
        <LearnMoreModal topic={helpTopic} onClose={() => setHelpTopic(null)} />
      )}
    </div>
  );
}
