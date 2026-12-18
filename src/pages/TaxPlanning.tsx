import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePlanStore, useProjection, useEnginePlan } from '../store/usePlanStore';
import StalePlanBanner from '../components/StalePlanBanner';
import IrmaaMagiLine from '../components/charts/IrmaaMagiLine';
import TaxDrag from '../components/charts/TaxDrag';
import CumulativeTaxCompare from '../components/charts/CumulativeTaxCompare';
import BalanceCompare from '../components/charts/BalanceCompare';
import StateTaxDrag from '../components/charts/StateTaxDrag';
import ChartFrame from '../components/charts/ChartFrame';
import { hasStateIncomeTax, stateProfile as stateProfileFor, stateRateRange } from '../engine/stateTax';
import { compareWithWithoutConversion } from '../engine/comparison';
import { compareWithWithoutQCD, qcdBenefitCopy } from '../engine/qcdBenefit';
import { computeHsaBenefit, hsaBenefitCopy } from '../engine/hsaBenefit';
import { fmtK, fmtPct } from '../lib/format';
import { asOfYear } from '../engine/asOf';
import { estMark, law } from '../engine/law';
import LearnMoreModal from '../components/LearnMoreModal';
import { QCD_HELP, HSA_HELP } from '../components/learnMoreTopics';

type TaxTab = 'federal' | 'state' | 'irmaa';

export default function TaxPlanning() {
  const proj = useProjection();
  const plan = useEnginePlan();
  const displayMode = usePlanStore((s) => s.displayMode);
  const real = displayMode === 'real';
  const stateProfile = stateProfileFor(plan.state) ?? stateProfileFor('IL')!;
  const actualStateRate = plan.state === 'CUSTOM' ? (plan.customStateTaxRate ?? 0) : stateProfile.effectiveRate;
  // Bracketed states (NY) have no flat rate: test the tables, not the rate (PS.6).
  const taxed = hasStateIncomeTax(plan.state, plan.customStateTaxRate);
  const rateLabel = stateRateRange(stateProfile.brackets) ?? fmtPct(actualStateRate, 2);

  // Honor ?tab=… (e.g. from the legacy /irmaa redirect). Under HashRouter the query lives inside
  // the hash, so it comes from the router, not window.location.search.
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<TaxTab>(() => {
    const q = searchParams.get('tab');
    return q === 'state' || q === 'irmaa' ? q : 'federal';
  });
  const [qcdHelpOpen, setQcdHelpOpen] = useState(false);
  const [hsaHelpOpen, setHsaHelpOpen] = useState(false);
  // HSA card: what the HSA pays tax-free and (when a retiree keeps contributing) the ACA effect. Null without either.
  const hsaCopy = useMemo(() => {
    const b = computeHsaBenefit(plan);
    return b ? hsaBenefitCopy(b) : null;
  }, [plan]);
  const cmp = useMemo(() => compareWithWithoutConversion(plan), [plan]);
  // "Tax saved by QCD": same plan with the gifts paid in cash instead. Null (card hidden) without QCDs.
  const qcdCopy = useMemo(() => {
    const b = compareWithWithoutQCD(plan);
    return b ? qcdBenefitCopy(b) : null;
  }, [plan]);
  const taxDelta = real
    ? (cmp.cumulativeTaxWith.at(-1) ?? 0) - (cmp.cumulativeTaxNo.at(-1) ?? 0)
    : (cmp.cumulativeTaxWithNom.at(-1) ?? 0) - (cmp.cumulativeTaxNoNom.at(-1) ?? 0);
  // Headline delta is after-tax (tax-adjusted) end balance — the optimizer's objective — so a
  // conversion that swaps pre-tax dollars for Roth doesn't read as a loss the way raw balance would.
  // The BalanceCompare chart below is plotted on the same after-tax basis when taxAdjActive, so its
  // end-of-plan gap equals this figure (no sign paradox between chart and summary).
  const balDelta = real ? cmp.endTaxAdjDelta : cmp.endTaxAdjDeltaNom;
  const taxAdjActive = (plan.assumptions.taxAdjOrdRate ?? 0.22) > 0 || (plan.assumptions.taxAdjLtcgRate ?? 0) > 0;
  const balLabel = taxAdjActive ? 'After-tax end balance' : 'End balance';
  const dollarLabel = real ? "today's $" : 'nominal $';

  return (
    <div className="page">
      <StalePlanBanner />
      <div className="page-header">
        <div className="page-header-inner">
          <div>
            <div className="page-eyebrow">Tax</div>
            <div className="page-title">Tax Planning</div>
            <div className="page-subtitle">Your projected federal trajectory, state tax exposure, and Medicare IRMAA crossings</div>
          </div>
          <div className="header-actions">
            <div className="toggle-group" role="tablist" aria-label="Tax view">
              <button className={`toggle-opt ${tab === 'federal' ? 'active' : ''}`} role="tab" aria-selected={tab === 'federal'} onClick={() => setTab('federal')}>Federal</button>
              <button className={`toggle-opt ${tab === 'state' ? 'active' : ''}`} role="tab" aria-selected={tab === 'state'} onClick={() => setTab('state')}>State</button>
              <button className={`toggle-opt ${tab === 'irmaa' ? 'active' : ''}`} role="tab" aria-selected={tab === 'irmaa'} onClick={() => setTab('irmaa')}>IRMAA</button>
            </div>
          </div>
        </div>
      </div>
      <div className="page-body">
        {tab === 'federal' && qcdCopy && (
          <div className="insight-card info" style={{ marginBottom: 20, borderRadius: 'var(--radius)' }}>
            <div className="insight-icon">◆</div>
            <div className="insight-content">
              <div className="insight-title">{qcdCopy.title}</div>
              <div className="insight-body">{qcdCopy.body}</div>
              <button
                onClick={() => setQcdHelpOpen(true)}
                style={{ background: 'transparent', border: 'none', padding: 0, marginTop: 6, cursor: 'pointer', fontSize: 11, color: 'var(--text-muted)', textDecoration: 'underline', textUnderlineOffset: 2 }}
              >
                ⓘ Learn more
              </button>
            </div>
          </div>
        )}
        {tab === 'federal' && hsaCopy && (
          <div className="insight-card success" style={{ marginBottom: 20, borderRadius: 'var(--radius)' }}>
            <div className="insight-icon">✚</div>
            <div className="insight-content">
              <div className="insight-title">{hsaCopy.title}</div>
              <div className="insight-body">{hsaCopy.body}</div>
              <button
                onClick={() => setHsaHelpOpen(true)}
                style={{ background: 'transparent', border: 'none', padding: 0, marginTop: 6, cursor: 'pointer', fontSize: 11, color: 'var(--text-muted)', textDecoration: 'underline', textUnderlineOffset: 2 }}
              >
                ⓘ Learn more
              </button>
            </div>
          </div>
        )}
        {hsaHelpOpen && <LearnMoreModal topic={HSA_HELP} onClose={() => setHsaHelpOpen(false)} />}
        {qcdHelpOpen && <LearnMoreModal topic={QCD_HELP} onClose={() => setQcdHelpOpen(false)} />}

        {tab === 'federal' && (
          <div className="panel" style={{ marginBottom: 20 }}>
            <div className="panel-header">
              <div className="panel-title"><div className="panel-title-dot"></div>Your Projected Tax Trajectory</div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Federal tax paid (bars, left axis) · Effective rate (line, right axis)</span>
            </div>
            <div className="panel-body">
              <ChartFrame caption="Bars are dollars of federal tax paid each year; the line is what % of taxable income that represents. To change the shape of this curve, adjust your withdrawal or Roth conversion strategy in Optimization Goal on Inputs or in the strategy panel on the Dashboard.">
                <TaxDrag proj={proj} real={real} height={300} />
              </ChartFrame>
            </div>
          </div>
        )}

        {tab === 'state' && (
          <div className="panel" style={{ marginBottom: 20 }}>
            <div className="panel-header">
              <div className="panel-title"><div className="panel-title-dot"></div>State Tax · {stateProfile.name}</div>
            </div>
            <div className="panel-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{ background: !taxed ? 'var(--success-light)' : 'var(--warning-light)', width: 52, height: 52, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                  {!taxed ? '✓' : '$'}
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Playfair Display',serif" }}>
                    {stateProfile.code === 'NONE'
                      ? 'State Tax Excluded'
                      : `${stateProfile.name}${!taxed ? ' — No State Income Tax' : ` — ${rateLabel}`}`}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{stateProfile.note}</div>
                </div>
              </div>
              <div className={`insight-card ${!taxed ? 'success' : 'warning'}`} style={{ margin: 0, borderRadius: 8 }}>
                <div className="insight-icon">{!taxed ? '✓' : '⚠'}</div>
                <div className="insight-content">
                  <div className="insight-title">
                    {!taxed
                      ? 'No state-tax drag on retirement income'
                      : stateProfile.retirementExempt
                      ? 'Retirement distributions are exempt'
                      : 'Retirement distributions are taxed at the state rate'}
                  </div>
                  <div className="insight-body">
                    {stateProfile.retirementExempt
                      ? 'Wages and rental income (if any) are taxed; 401(k)/IRA/Roth/Pension/SS are not.'
                      : 'IRA, 401(k), and pension distributions count as taxable ordinary income.'}
                  </div>
                </div>
              </div>
              {taxed && (
                <div style={{ marginTop: 20 }}>
                  <ChartFrame caption={`Bars are dollars of state tax paid each year; the line is state tax as a % of total income (MAGI). ${stateProfile.name} amounts are ${asOfYear()} law${plan.state === 'NY' ? '; later years use the enacted rate schedule' : plan.state === 'IL' ? '; the basic exemption grows with inflation' : ''}.`}>
                    <StateTaxDrag proj={proj} real={real} height={260} />
                  </ChartFrame>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'irmaa' && (
          <>
            <div className="panel" style={{ marginBottom: 20 }}>
              <div className="panel-header">
                <div className="panel-title"><div className="panel-title-dot"></div>Projected MAGI vs IRMAA Thresholds</div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Tier ceilings for the premium year, in {dollarLabel}</span>
              </div>
              <div className="panel-body">
                <ChartFrame caption={`Each year's MAGI sets Medicare premiums two years later, so each dashed line is the IRMAA tier ceiling for that later year (${asOfYear()} ceilings${estMark(law(), 'irmaaTiersMFJ', 'irmaaTiersSingle')} grown with inflation), in ${dollarLabel}. Where your MAGI line crosses one, premiums step up two years later.`}>
                  <IrmaaMagiLine proj={proj} real={real} height={320} />
                </ChartFrame>
              </div>
            </div>
            <div className="insight-card warning" style={{ marginBottom: 20, borderRadius: 'var(--radius)' }}>
              <div className="insight-icon">⚕</div>
              <div className="insight-content">
                <div className="insight-title">Medicare premium surcharges kick in when MAGI exceeds Tier 1</div>
                <div className="insight-body">IRMAA is a 2-year lookback: today's MAGI affects premiums 2 years later. Roth conversions in low-bracket years can keep future MAGI below the next tier and save hundreds to thousands of dollars per year in Part B and Part D add-ons.</div>
              </div>
            </div>
          </>
        )}


        <div className="panel">
          <div className="panel-header">
            <div className="panel-title"><div className="panel-title-dot"></div>Roth Conversion Impact · Cumulative Tax</div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>With vs Without conversions</span>
          </div>
          <div className="panel-body">
            <ChartFrame caption="With vs without Roth conversions. The gap is your lifetime federal tax delta from the conversion strategy.">
              <CumulativeTaxCompare cmp={cmp} real={real} height={260} />
            </ChartFrame>
            <div style={{ marginTop: 10, fontSize: 12, color: taxDelta < 0 ? 'var(--success)' : 'var(--text-muted)' }}>
              {taxDelta < 0
                ? `Conversions save ${fmtK(Math.abs(taxDelta))} in lifetime federal tax (${dollarLabel})`
                : taxDelta > 1000
                ? `Conversions add ${fmtK(taxDelta)} in lifetime federal tax (${dollarLabel}) — consider reducing scope`
                : 'Conversion impact is currently minimal — enable a conversion mode in Optimization Goal on Inputs or in the strategy panel on the Dashboard'}
            </div>
          </div>
        </div>

        <div className="panel" style={{ marginTop: 20 }}>
          <div className="panel-header">
            <div className="panel-title"><div className="panel-title-dot"></div>Roth Conversion Impact · Portfolio Balance</div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>With vs Without conversions</span>
          </div>
          <div className="panel-body">
            <ChartFrame caption={taxAdjActive
              ? "After-tax portfolio value (pre-tax accounts haircut by the tax still owed on them, Roth counted in full) — the same basis the optimizer maximizes. The end-of-plan gap between the two lines equals the benefit figure below."
              : "Gross portfolio balance. The end-of-plan gap between the two lines equals the benefit figure below."}>
              <BalanceCompare cmp={cmp} real={real} height={260} taxAdj={taxAdjActive} />
            </ChartFrame>
            <div style={{ marginTop: 10, fontSize: 12, color: balDelta > 0 ? 'var(--success)' : 'var(--text-muted)' }}>
              {`${balLabel} with conversions: ${balDelta >= 0 ? '+' : ''}${fmtK(balDelta)} (${dollarLabel})`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
