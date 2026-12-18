import { useState, type CSSProperties } from 'react';
import type { SavedPlan } from '../schemas/savedPlan';
import type { PersonPortfolio } from '../schemas/plan';
import { usePlanStore } from '../store/usePlanStore';
import { listStates } from '../engine/stateTax';
import { ageChipLabel, calendarYearAge } from '../lib/ageUtils';
import { fmtK, fmtM, fmtPct } from '../lib/format';
import { Field, Money, Pct, Int, Text, Select, Group, Panel } from './ui';
import { sameSel, type Selection, type Who, type AccountKind } from './model';
import { asOfYear } from '../engine/asOf';

const isValidDob = (iso: string): boolean => {
  if (!iso || iso.length < 10) return false;
  const yr = parseInt(iso.slice(0, 4), 10);
  const age = calendarYearAge(iso);
  return yr >= 1900 && age >= 10 && age <= 100;
};

export function Household({ plan, sel, onSelect }: { plan: SavedPlan; sel: Selection; onSelect: (s: Selection) => void }) {
  const setA = usePlanStore((s) => s.setPersonA);
  const setB = usePlanStore((s) => s.setPersonB);
  const addB = usePlanStore((s) => s.addPersonB);
  const removeB = usePlanStore((s) => s.removePersonB);
  const setState = usePlanStore((s) => s.setState);
  const setRate = usePlanStore((s) => s.setCustomStateTaxRate);
  const asm = plan.assumptions;
  return (
    <Panel id="household" title="Household" meta={`${plan.personB ? 'Couple' : 'Single'} · ${plan.state === 'NONE' ? 'no state tax' : plan.state}`}>
      <div className="lx-people">
        <PersonCard who="A" p={plan.personA} onChange={setA} />
        {plan.personB ? <PersonCard who="B" p={plan.personB} onChange={setB} onRemove={removeB} />
          : <button type="button" className="add" onClick={addB}>+ Add a spouse or partner</button>}
      </div>
      <div className="lx-hh">
        <div style={{ width: 230 }}>
          <Field label="State" hint="TX/FL/WA exact; CA/NY/IL approximate">
            <Select ariaLabel="State" value={plan.state} options={listStates().map((s) => [s.code, s.code === 'CUSTOM' ? s.name : `${s.name} (${s.code})`] as const)}
              onChange={(v) => { setState(v); if (v === 'CUSTOM' && plan.customStateTaxRate == null) setRate(0.05); }} />
          </Field>
        </div>
        {plan.state === 'CUSTOM' && <div style={{ width: 130 }}><Field label="Flat rate" hint="Incl. SS and retirement"><Pct ariaLabel="Custom state rate" digits={2} value={plan.customStateTaxRate ?? 0.05} min={0} max={0.2} onCommit={setRate} /></Field></div>}
        <div className="lx-field" style={{ flex: 1, minWidth: 220 }}>
          <span className="lbl">Health cover before Medicare</span>
          <button type="button" className="lx-tile" aria-current={sameSel(sel, { kind: 'aca' })} onClick={() => onSelect({ kind: 'aca' })} style={{ '--sw': 'var(--c-medical)' } as CSSProperties}>
            <span className="sw" /><span className="t"><b>{asm.modelACA ? 'ACA marketplace' : 'Not modelled'}</b><small>{asm.modelACA ? (asm.acaNoSubsidy ? 'Full premium, no subsidy' : `Subsidised · household of ${asm.acaHouseholdSize}`) : 'Employer cover, or add marketplace premiums'}</small></span>
            <span className="num" style={{ textAlign: 'right', paddingRight: 4 }}>{asm.modelACA ? `${fmtK(asm.acaBenchmarkPremium)}/person` : 'Set up'}</span>
          </button>
        </div>
      </div>
    </Panel>
  );
}

function PersonCard({ who, p, onChange, onRemove }: { who: Who; p: SavedPlan['personA']; onChange: (patch: Partial<SavedPlan['personA']>) => void; onRemove?: () => void }) {
  const [dob, setDob] = useState(p.dob);
  const [seen, setSeen] = useState(p.dob);
  if (p.dob !== seen) { setSeen(p.dob); setDob(p.dob); }
  return (
    <div className="lx-person">
      <div className="hd">
        <span className="lbl">{who === 'A' ? 'You' : 'Partner'}</span>
        <span className="age">{isValidDob(dob) ? ageChipLabel(dob) : 'Check the date'}</span>
      </div>
      <div className="lx-grid lx-g2">
        <Field label="Name"><Text ariaLabel={`Person ${who} name`} value={p.name} onChange={(name) => onChange({ name })} /></Field>
        <Field label="Born">
          <div className="lx-inp"><input type="date" aria-label={`Person ${who} date of birth`} value={dob}
            onChange={(e) => { setDob(e.target.value); if (isValidDob(e.target.value)) onChange({ dob: e.target.value }); }}
            onBlur={() => { if (!isValidDob(dob)) setDob(p.dob); }} /></div>
        </Field>
        <Field label="Retires at"><Int ariaLabel={`Person ${who} retirement age`} value={p.retirementAge} min={40} max={80} onCommit={(retirementAge) => onChange({ retirementAge })} /></Field>
        <Field label="Plan through age"><Int ariaLabel={`Person ${who} plan through age`} value={p.planThroughAge} min={60} max={115} onCommit={(planThroughAge) => onChange({ planThroughAge })} /></Field>
      </div>
      {onRemove && <button type="button" className="lx-btn danger sm" style={{ alignSelf: 'flex-start' }} onClick={onRemove}>Remove partner</button>}
    </div>
  );
}

const ACCT: { k: Exclude<AccountKind, 'saving' | 'hsa'>; label: string; sw: string }[] = [
  { k: 'taxable', label: 'Taxable brokerage', sw: 'var(--c-taxable)' },
  { k: 'traditional', label: 'Pre-tax 401(k) / IRA', sw: 'var(--c-trad)' },
  { k: 'roth', label: 'Roth', sw: 'var(--c-roth)' },
];

export function Accounts({ plan, sel, onSelect }: { plan: SavedPlan; sel: Selection; onSelect: (s: Selection) => void }) {
  const setA = usePlanStore((s) => s.setPersonAPortfolio);
  const setB = usePlanStore((s) => s.setPersonBPortfolio);
  const pf = plan.portfolio;
  const total = [pf.personA, pf.personB].reduce((s, p) => s + (p ? p.taxable + p.traditional + p.roth + (p.hsa ?? 0) : 0), 0);
  const rungs = pf.tipsLadder?.rungs ?? [];
  const col = (who: Who, name: string, d: PersonPortfolio) => {
    const on = who === 'A' ? setA : setB;
    const tile = (k: AccountKind, label: string, sw: string, sub: string, value: number | null, commit?: (v: number) => void) => {
      const s: Selection = { kind: 'account', who, account: k };
      return (
        <div key={k} className="lx-tile" role="group" aria-current={sameSel(sel, s)} style={{ '--sw': sw } as CSSProperties}>
          <span className="sw" />
          <button type="button" className="t" style={{ all: 'unset', cursor: 'pointer', minWidth: 0 }} onClick={() => onSelect(s)} aria-label={`${label} details`}>
            <b>{label}</b><small>{sub}</small>
          </button>
          {commit && value != null ? <Money ariaLabel={`${name} ${label}`} value={value} onCommit={commit} /> : <button type="button" className="lx-btn sm" onClick={() => onSelect(s)}>Details</button>}
        </div>
      );
    };
    const basisPct = d.taxable > 0 ? Math.round(Math.max(0, (1 - (d.taxableBasis ?? d.taxable * 0.5) / d.taxable) * 100)) : 0;
    const hasHsa = (d.hsa ?? 0) > 0 || (d.hsaContribution ?? 0) > 0;
    const split = d.contribSplit;
    return (
      <div className="lx-acct-col" key={who}>
        <div className="hd"><b>{name}</b><span className="tot">{fmtM(d.taxable + d.traditional + d.roth + (d.hsa ?? 0))}</span></div>
        {ACCT.map(({ k, label, sw }) => tile(k, label, sw,
          k === 'taxable' ? (d.taxable > 0 ? `${basisPct}% unrealized gain` : 'Brokerage, savings') : k === 'traditional' ? '401(k), 403(b), IRA' : d.rothBasis != null ? `${fmtK(d.rothBasis)} contributions` : 'Roth 401(k), Roth IRA',
          d[k], (v) => on({ [k]: v } as Partial<PersonPortfolio>)))}
        {hasHsa ? tile('hsa', 'HSA', 'var(--c-hsa)', `${fmtK(d.hsaContribution ?? 0)}/yr · ${d.hsaCoverage ?? 'self'}`, d.hsa ?? 0, (v) => on({ hsa: v > 0 ? v : undefined }))
          : <button type="button" className="lx-tile add" onClick={() => onSelect({ kind: 'account', who, account: 'hsa' })}>+ Add an HSA</button>}
        <div className="lx-tile" role="group" aria-current={sameSel(sel, { kind: 'account', who, account: 'saving' })} style={{ '--sw': 'var(--ink-2)' } as CSSProperties}>
          <span className="sw" />
          <button type="button" className="t" style={{ all: 'unset', cursor: 'pointer', minWidth: 0 }} onClick={() => onSelect({ kind: 'account', who, account: 'saving' })}>
            <b>Yearly saving</b>
            <small>{fmtPct(split.taxable, 0)} taxable · {fmtPct(split.traditional, 0)} pre-tax · {fmtPct(split.roth, 0)} Roth{d.spousalContribution ? ' · spousal IRA' : ''}</small>
            <span className="lx-mix" aria-hidden><i style={{ flex: split.taxable, background: 'var(--c-taxable)' }} /><i style={{ flex: split.traditional, background: 'var(--c-trad)' }} /><i style={{ flex: split.roth, background: 'var(--c-roth)' }} /></span>
          </button>
          <Money ariaLabel={`${name} yearly saving`} value={d.annualContribution} onCommit={(annualContribution) => on({ annualContribution })} />
        </div>
      </div>
    );
  };
  return (
    <Panel id="accounts" title="Accounts" meta={`${fmtM(total)} · balances on Jan 1, ${asOfYear()}`}>
      <div className="lx-acct-cols">
        {col('A', plan.personA.name || 'Person A', pf.personA)}
        {pf.personB && col('B', plan.personB?.name || 'Person B', pf.personB)}
      </div>
      <button type="button" className={rungs.length ? 'lx-tile' : 'lx-tile add'} aria-current={sameSel(sel, { kind: 'tips' })} onClick={() => onSelect({ kind: 'tips' })} style={{ '--sw': 'var(--c-tips)' } as CSSProperties}>
        {rungs.length ? (<>
          <span className="sw" /><span className="t"><b>TIPS ladder</b><small>{rungs.length} rungs · {Math.min(...rungs.map((r) => r.maturityYear))}–{Math.max(...rungs.map((r) => r.maturityYear))}</small></span>
          <span className="num" style={{ textAlign: 'right', paddingRight: 4 }}>{fmtK(rungs.reduce((s, r) => s + r.adjustedPrincipal, 0))}</span>
        </>) : '+ Add a TIPS ladder (inflation-protected bonds held to maturity)'}
      </button>
    </Panel>
  );
}

export function Assumptions({ plan }: { plan: SavedPlan }) {
  const set = usePlanStore((s) => s.setAssumptions);
  const a = plan.assumptions;
  const div = a.taxableDivYield ?? 0, ex = a.taxableExemptYield ?? 0;
  const muniBoth = ex > 0 && plan.incomeStreams.some((s) => s.type === 'MuniBond');
  return (
    <Panel id="assumptions" title="Assumptions" meta={`${fmtPct(a.tradReturn)} return · ${fmtPct(a.inflation)} inflation`}>
      <div className="lx-grid lx-g4">
        <Field label="Taxable return"><Pct ariaLabel="Taxable return" value={a.taxableReturn} onCommit={(taxableReturn) => set({ taxableReturn })} /></Field>
        <Field label="Pre-tax return"><Pct ariaLabel="Pre-tax return" value={a.tradReturn} onCommit={(tradReturn) => set({ tradReturn })} /></Field>
        <Field label="Roth return"><Pct ariaLabel="Roth return" value={a.rothReturn} onCommit={(rothReturn) => set({ rothReturn })} /></Field>
        <Field label="Inflation" hint="Yearly CPI"><Pct ariaLabel="Inflation" value={a.inflation} onCommit={(inflation) => set({ inflation })} /></Field>
      </div>
      <Group title="Brokerage yield" summary={div || ex ? `${fmtPct(div, 2)} dividends · ${fmtPct(ex, 2)} tax-exempt` : 'All growth deferred'} open={div > 0 || ex > 0}>
        <div className="lx-grid lx-g4">
          <Field label="Dividend / interest yield" hint="Taxed each year"><Pct ariaLabel="Dividend yield" digits={2} value={div} onCommit={(v) => set({ taxableDivYield: Math.min(Math.max(v, 0), Math.max(0, a.taxableReturn - ex)) })} /></Field>
          <Field label="Of which qualified" hint="Taxed at capital-gains rates"><Pct ariaLabel="Qualified share" digits={0} disabled={div === 0} value={a.taxableQualifiedPct ?? 0.8} onCommit={(v) => set({ taxableQualifiedPct: Math.min(Math.max(v, 0), 1) })} /></Field>
          <Field label="Tax-exempt yield" hint="Munis: counts for SS, ACA, IRMAA, not AGI"><Pct ariaLabel="Tax-exempt yield" digits={2} value={ex} onCommit={(v) => set({ taxableExemptYield: Math.min(Math.max(v, 0), Math.max(0, a.taxableReturn - div)) })} /></Field>
          <Field label="Of which state-taxable"><Pct ariaLabel="State-taxable share" digits={0} disabled={ex === 0} value={a.taxableExemptStatePct ?? 1} onCommit={(v) => set({ taxableExemptStatePct: Math.min(Math.max(v, 0), 1) })} /></Field>
        </div>
        {(div > 0 || ex > 0) && (
          <div style={{ maxWidth: 260 }}><Field label="Reinvested" hint="100% is full DRIP. Lower values pay yield out as cash before shares are sold; tax is the same.">
            <Pct ariaLabel="Reinvested share" digits={0} value={1 - (a.taxableDistributePct ?? 0)} onCommit={(v) => set({ taxableDistributePct: Math.min(Math.max(1 - v, 0), 1) })} /></Field></div>
        )}
        {muniBoth && <div className="lx-note warn">Muni income may be counted twice: you also have a tax-exempt income stream. Use the yield for munis inside the brokerage and the stream only for bonds held outside it.</div>}
      </Group>
      <Group title="After-tax legacy" summary={`${fmtPct(a.taxAdjOrdRate ?? 0.22)} on pre-tax · ${fmtPct(a.taxAdjLtcgRate ?? 0)} on gains`}>
        <div className="lx-grid lx-g4">
          <Field label="Tax on pre-tax balance" hint="Blended rate heirs pay when withdrawn"><Pct ariaLabel="Pre-tax legacy rate" value={a.taxAdjOrdRate ?? 0.22} min={0} max={0.6} onCommit={(v) => set({ taxAdjOrdRate: v })} /></Field>
          <Field label="Tax on brokerage gains" hint="Applied to gain above basis"><Pct ariaLabel="Gains legacy rate" value={a.taxAdjLtcgRate ?? 0} min={0} max={0.4} onCommit={(v) => set({ taxAdjLtcgRate: v })} /></Field>
        </div>
        <div className="lx-note">Roth counts at face value. These rates put all three account types on equal footing when the plan scores what you leave behind. Set both to 0% for raw balances.</div>
      </Group>
    </Panel>
  );
}
