import { useState } from 'react';
import type { IncomeStream, ExpenseStream, LumpSumEvent, PersonPortfolio } from '../schemas/plan';
import type { SavedPlan } from '../schemas/savedPlan';
import { usePlanStore } from '../store/usePlanStore';
import { calendarYearAge, exactAgeFromDob } from '../lib/ageUtils';
import { fmtFull, fmtK, fmtPct } from '../lib/format';
import { law } from '../engine/law';
import { INHERITED_DEADLINE_YEARS, IRA_CATCHUP_AGE } from '../engine/law/statutory';
import { hsaLimit, HSA_MEDICARE_AGE } from '../engine/hsa';
import { past59Half } from '../engine/earlyWithdrawal';
import { rmdStartAgeForDob } from '../engine/rmd';
import { TipsLadderCard } from '../components/inputs/TipsLadderCard';
import LearnMoreModal from '../components/LearnMoreModal';
import { HSA_HELP } from '../components/learnMoreTopics';
import { Field, Money, Pct, Int, Text, Select, Seg, Check, Group, GrowthControl, EndControl } from './ui';
import { INCOME_TYPE_LABEL, BUCKET_LABEL, type Selection, type Who, type PlanChecks } from './model';
import { COVERAGE } from './coverage';
import { asOfYear } from '../engine/asOf';

const positive = (v: number): number | undefined => (v > 0 ? v : undefined);

export function Inspector({ plan, sel, checks, onClose }: { plan: SavedPlan; sel: Selection; checks: PlanChecks; onClose: () => void }) {
  if (!sel) return <Overview checks={checks} />;
  const body = (() => {
    switch (sel.kind) {
      case 'income': { const s = plan.incomeStreams.find((x) => x.id === sel.id); return s ? <IncomeEditor plan={plan} s={s} onDone={onClose} /> : null; }
      case 'expense': { const s = plan.expenseStreams.find((x) => x.id === sel.id); return s ? <ExpenseEditor plan={plan} s={s} onDone={onClose} /> : null; }
      case 'event': { const e = (plan.lumpSumEvents ?? []).find((x) => x.id === sel.id); return e ? <EventEditor plan={plan} e={e} onDone={onClose} /> : null; }
      case 'account': return <AccountEditor plan={plan} who={sel.who} account={sel.account} />;
      case 'tips': return <TipsEditor plan={plan} />;
      case 'aca': return <AcaEditor plan={plan} />;
      case 'coverage': return <Coverage />;
      default: return null;
    }
  })();
  const head = headFor(plan, sel);
  return (
    <>
      <div className="lx-ih">
        <div><div className="k">{head.kind}</div><h3>{head.title}</h3></div>
        <button type="button" className="lx-btn ghost sm x" onClick={onClose} aria-label="Close inspector">✕</button>
      </div>
      <div className="lx-ib">{body ?? <p className="muted">This item was removed.</p>}</div>
    </>
  );
}

function headFor(plan: SavedPlan, sel: NonNullable<Selection>): { kind: string; title: string } {
  const name = (w: Who) => (w === 'A' ? plan.personA.name : plan.personB?.name) || `Person ${w}`;
  switch (sel.kind) {
    case 'income': { const s = plan.incomeStreams.find((x) => x.id === sel.id); return { kind: s ? INCOME_TYPE_LABEL[s.type] : 'Income', title: s?.description || 'Income' }; }
    case 'expense': { const s = plan.expenseStreams.find((x) => x.id === sel.id); return { kind: `${s?.category ?? 'general'} spending`, title: s?.description || 'Expense' }; }
    case 'event': { const e = (plan.lumpSumEvents ?? []).find((x) => x.id === sel.id); return { kind: e ? BUCKET_LABEL[e.bucket] : 'One-time', title: e?.description || 'Event' }; }
    case 'account': return { kind: name(sel.who), title: { taxable: 'Taxable brokerage', traditional: 'Pre-tax 401(k) / IRA', roth: 'Roth', hsa: 'Health savings account', saving: 'Yearly saving' }[sel.account] };
    case 'tips': return { kind: 'Household', title: 'TIPS ladder' };
    case 'aca': return { kind: 'Household', title: 'Health cover before Medicare' };
    case 'coverage': return { kind: 'Lab', title: 'Where every input lives' };
    default: return { kind: '', title: '' };
  }
}

function Overview({ checks }: { checks: PlanChecks }) {
  return (
    <div className="lx-ib" style={{ paddingTop: 20 }}>
      <div><div className="lbl">Inspector</div><p style={{ marginTop: 6, color: 'var(--ink-2)' }}>Select anything on the timeline or an account to see and edit all of its details here.</p></div>
      <div>
        <div className="lbl" style={{ marginBottom: 8 }}>Plan checks · {checks.warnings.length}</div>
        {checks.warnings.length === 0 ? <p className="muted">No issues found.</p> : (
          <div className="lx-checks">
            {checks.warnings.map((w) => <div key={w.id} className={`c ${w.severity}`}><i>{w.severity === 'error' ? '!' : w.severity === 'warn' ? '⚑' : 'i'}</i><span>{w.message}</span></div>)}
          </div>
        )}
      </div>
    </div>
  );
}

const ownerOptions = (plan: SavedPlan) => [
  ['A', plan.personA.name || 'Person A'] as const,
  ...(plan.personB ? [['B', plan.personB.name || 'Person B'] as const] : []),
  ['Household', 'Household'] as const,
];
const minStartAge = (plan: SavedPlan, whose: 'A' | 'B' | 'Household') => {
  const A = plan.personA, B = plan.personB;
  if (whose === 'B' && B) return B.retirementAge;
  if (whose === 'Household' && B) return Math.min(A.retirementAge, B.retirementAge);
  return A.retirementAge;
};

function IncomeEditor({ plan, s, onDone }: { plan: SavedPlan; s: IncomeStream; onDone: () => void }) {
  const update = usePlanStore((st) => st.updateIncomeStream);
  const remove = usePlanStore((st) => st.removeIncomeStream);
  const u = (patch: Partial<IncomeStream>) => update(s.id, patch);
  const isSS = s.type === 'SS';
  const lockedSS = isSS && plan.incomeStreams.filter((x) => x.type === 'SS' && x.whose === s.whose).length <= 1;
  const minAge = minStartAge(plan, s.whose);
  const muniBoth = s.type === 'MuniBond' && (plan.assumptions.taxableExemptYield ?? 0) > 0;
  return (
    <>
      <Field label="Name"><Text ariaLabel="Name" value={s.description} onChange={(description) => u({ description })} /></Field>
      <div className="lx-grid lx-g2">
        <Field label="Type">
          <Select ariaLabel="Type" value={s.type} options={(Object.keys(INCOME_TYPE_LABEL) as IncomeStream['type'][]).map((t) => [t, INCOME_TYPE_LABEL[t]] as const)}
            onChange={(type) => { const exempt = type === 'MuniBond' || type === 'VA'; u({ type, taxablePct: exempt ? 0 : s.taxablePct === 0 ? 1 : s.taxablePct, ...(type === 'VA' ? { stateTaxablePct: 0 } : {}), ...(type === 'SS' ? { end: { mode: 'lastSurvivor' as const }, survivorPct: 0 } : {}) }); }} />
        </Field>
        <Field label="Whose"><Select ariaLabel="Whose" value={s.whose} options={ownerOptions(plan)} onChange={(whose) => u({ whose })} /></Field>
      </div>
      <Field label="Amount per year" hint="In today's dollars at the start age"><Money ariaLabel="Annual amount" value={s.annualAmount} onCommit={(v) => u({ annualAmount: Math.round(v) })} /></Field>
      <div className="lx-grid lx-g2">
        <Field label="Starts at age" hint={`Earliest ${minAge} (retirement)`}><Int ariaLabel="Start age" value={s.startAge} min={minAge} max={110} onCommit={(v) => u({ startAge: Math.max(v, minAge) })} /></Field>
        {lockedSS ? <Field label="Ends" hint="Social Security never stops; the survivor benefit is built in."><div className="lx-inp"><span>Last survivor</span></div></Field>
          : <EndControl end={s.end} startAge={s.startAge} onChange={(end) => u({ end })} />}
      </div>
      <GrowthControl label="Grows" value={s.growthPct} inflation={plan.assumptions.inflation} onChange={(growthPct) => u({ growthPct })} />
      <Group title="Taxes and survivors" summary={`${fmtPct(s.taxablePct, 0)} federally taxable`} open={s.survivorPct > 0 || (s.stateTaxablePct ?? 1) < 1}>
        <div className="lx-grid lx-g2">
          <Field label="Survivor keeps" hint={isSS ? 'Modelled automatically for Social Security' : 'Share that continues after the owner dies'}>
            {isSS ? <div className="lx-inp"><span>Built in</span></div> : <Pct ariaLabel="Survivor percent" digits={0} value={s.survivorPct} min={0} max={1} onCommit={(survivorPct) => u({ survivorPct })} />}
          </Field>
          <Field label="State-taxable" hint={s.type === 'VA' ? 'VA disability is exempt from state tax' : 'Used with a custom flat-rate state'}>
            <Pct ariaLabel="State taxable percent" digits={0} value={s.stateTaxablePct ?? 1} min={0} max={1} disabled={s.type === 'VA'} onCommit={(stateTaxablePct) => u({ stateTaxablePct })} />
          </Field>
        </div>
        <div className="lx-note">Federally taxable share follows the type: {INCOME_TYPE_LABEL[s.type]} is {fmtPct(s.taxablePct, 0)} taxable.</div>
      </Group>
      {muniBoth && <div className="lx-note warn">Muni income may be counted twice. You also have a {fmtPct(plan.assumptions.taxableExemptYield ?? 0, 2)} tax-exempt yield on the brokerage. Use this stream only for bonds held outside it.</div>}
      <Footer onDelete={() => { remove(s.id); onDone(); }} />
    </>
  );
}

function ExpenseEditor({ plan, s, onDone }: { plan: SavedPlan; s: ExpenseStream; onDone: () => void }) {
  const update = usePlanStore((st) => st.updateExpenseStream);
  const remove = usePlanStore((st) => st.removeExpenseStream);
  const u = (patch: Partial<ExpenseStream>) => update(s.id, patch);
  const minAge = minStartAge(plan, s.whose);
  const pf = plan.portfolio;
  const hasHsa = [pf.personA, pf.personB].some((p) => (p?.hsa ?? 0) > 0 || (p?.hsaContribution ?? 0) > 0);
  const cat = s.category ?? 'general';
  return (
    <>
      <Field label="Name"><Text ariaLabel="Name" value={s.description} onChange={(description) => u({ description })} /></Field>
      <Field label="Kind of spending">
        <Seg label="Category" value={cat} options={[['general', 'General'], ['medical', 'Medical'], ['charitable', 'Charitable']] as const}
          onChange={(picked) => { const category = picked === 'general' ? undefined : picked; u(category === 'charitable' ? { category } : { category, qcd: undefined }); }} />
      </Field>
      {cat === 'medical' && <div className="lx-note">{hasHsa ? 'Your HSA can pay this tax-free.' : 'Medical spending can be paid from an HSA if you add one.'}</div>}
      {cat === 'charitable' && (
        <Check checked={s.qcd !== false} onChange={(v) => u({ qcd: v ? undefined : false })}>
          Paid directly to a public charity. From 70½ it is paid straight from your IRA as a QCD and isn't taxed. Untick for a donor-advised fund or private foundation.
        </Check>
      )}
      <Field label="Amount per year" hint="Today's dollars">
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1 }}><Money ariaLabel="Annual amount" value={s.annualAmount} onCommit={(v) => u({ annualAmount: Math.round(v) })} /></div>
          <button type="button" className="lx-btn" aria-pressed={s.fixedAmount === true} onClick={() => u({ fixedAmount: s.fixedAmount === true ? undefined : true })}
            title="Locked amounts stay as entered when Max Spending or the spending slider changes your spending">{s.fixedAmount ? '🔒 Locked' : 'Lock'}</button>
        </div>
      </Field>
      <div className="lx-grid lx-g2">
        <Field label="Whose"><Select ariaLabel="Whose" value={s.whose} options={ownerOptions(plan)} onChange={(whose) => u({ whose })} /></Field>
        <Field label="Starts at age"><Int ariaLabel="Start age" value={s.startAge} min={minAge} max={110} onCommit={(v) => u({ startAge: Math.max(v, minAge) })} /></Field>
      </div>
      <EndControl end={s.end} startAge={s.startAge} onChange={(end) => u({ end })} />
      <GrowthControl label="Rises" value={s.inflationPct} inflation={plan.assumptions.inflation} onChange={(inflationPct) => u({ inflationPct })} />
      <Group title="After a death" summary={`${fmtPct(s.survivorPct, 0)} continues`} open={s.survivorPct !== 1}>
        <Field label="Survivor keeps" hint="Share of this spending that continues for the survivor"><Pct ariaLabel="Survivor percent" digits={0} value={s.survivorPct} min={0} max={1} onCommit={(survivorPct) => u({ survivorPct })} /></Field>
      </Group>
      <Footer onDelete={() => { remove(s.id); onDone(); }} />
    </>
  );
}

function EventEditor({ plan, e, onDone }: { plan: SavedPlan; e: LumpSumEvent; onDone: () => void }) {
  const update = usePlanStore((st) => st.updateLumpSumEvent);
  const remove = usePlanStore((st) => st.removeLumpSumEvent);
  const u = (patch: Partial<LumpSumEvent>) => update(e.id, patch);
  const ageNow = (w: LumpSumEvent['whose']) => calendarYearAge(w === 'B' && plan.personB ? plan.personB.dob : plan.personA.dob);
  const inherited = (b: LumpSumEvent['bucket']) => b === 'inheritedPreTaxIRA' || b === 'inheritedRoth';
  const minAge = (w: LumpSumEvent['whose'], b: LumpSumEvent['bucket']) => ageNow(w) - (inherited(b) ? INHERITED_DEADLINE_YEARS : 0);
  const past = inherited(e.bucket) && e.age < ageNow(e.whose);
  const yearsAgo = ageNow(e.whose) - e.age;
  return (
    <>
      <Field label="Name"><Text ariaLabel="Name" value={e.description} onChange={(description) => u({ description })} /></Field>
      <Field label="Goes into">
        <Select ariaLabel="Account" value={e.bucket} options={(Object.keys(BUCKET_LABEL) as LumpSumEvent['bucket'][]).map((b) => [b, BUCKET_LABEL[b]] as const)}
          onChange={(bucket) => u({ bucket, age: Math.max(e.age, minAge(e.whose, bucket)) })} />
      </Field>
      <div className="lx-grid lx-g2">
        <Field label="Whose"><Select ariaLabel="Whose" value={e.whose} options={ownerOptions(plan)} onChange={(whose) => u({ whose, age: Math.max(e.age, minAge(whose, e.bucket)) })} /></Field>
        <Field label={inherited(e.bucket) ? 'Your age when the owner died' : 'At age'}><Int ariaLabel="Age" value={e.age} min={minAge(e.whose, e.bucket)} max={115} onCommit={(v) => u({ age: Math.max(v, minAge(e.whose, e.bucket)) })} /></Field>
      </div>
      <Field label={past ? `Balance on Jan 1, ${asOfYear()}` : 'Amount'} hint={past ? undefined : "Nominal dollars, the amount you expect to receive"}>
        <Money ariaLabel="Amount" value={e.amount} onCommit={(amount) => u({ amount })} />
      </Field>
      {e.bucket === 'inheritedPreTaxIRA' && (
        <Check checked={e.ownerStartedRmds ?? false} onChange={(v) => u({ ownerStartedRmds: v })}>The original owner had already started required withdrawals, so you take a yearly minimum too.</Check>
      )}
      {past && <div className="lx-note">Inherited {yearsAgo} {yearsAgo === 1 ? 'year' : 'years'} ago. It must be emptied within {INHERITED_DEADLINE_YEARS + 1 - yearsAgo} years, counting this one. Leave it out of your account balances.</div>}
      {inherited(e.bucket) && !past && <div className="lx-note">Added to your {e.bucket === 'inheritedRoth' ? 'Roth' : 'pre-tax'} money and emptied within 10 years. The optimizer picks the timing to keep taxes low.</div>}
      {e.bucket === 'inheritedHSA' && <div className="lx-note">An inherited HSA is taxed as ordinary income in the year you receive it.</div>}
      <Footer onDelete={() => { remove(e.id); onDone(); }} />
    </>
  );
}

function AccountEditor({ plan, who, account }: { plan: SavedPlan; who: Who; account: 'taxable' | 'traditional' | 'roth' | 'hsa' | 'saving' }) {
  const setA = usePlanStore((s) => s.setPersonAPortfolio);
  const setB = usePlanStore((s) => s.setPersonBPortfolio);
  const setAssumptions = usePlanStore((s) => s.setAssumptions);
  const setHsaPolicy = usePlanStore((s) => s.setHsaPolicy);
  const [help, setHelp] = useState(false);
  const person = who === 'A' ? plan.personA : plan.personB;
  const data = who === 'A' ? plan.portfolio.personA : plan.portfolio.personB;
  if (!person || !data) return <p className="muted">No second person on this plan.</p>;
  const on = (patch: Partial<PersonPortfolio>) => (who === 'A' ? setA : setB)(patch);
  const age = calendarYearAge(person.dob);
  const retired = exactAgeFromDob(person.dob) >= person.retirementAge;
  const asm = plan.assumptions;

  if (account === 'taxable') {
    const basis = data.taxableBasis ?? data.taxable * 0.5;
    return (
      <>
        <Field label="Balance"><Money ariaLabel="Taxable balance" value={data.taxable} onCommit={(taxable) => on({ taxable })} /></Field>
        <Field label="Cost basis" hint={data.taxable > 0 ? `${Math.round(Math.max(0, (1 - basis / data.taxable) * 100))}% of the balance is unrealized gain` : undefined}>
          <Money ariaLabel="Cost basis" value={basis} onCommit={(v) => on({ taxableBasis: Math.min(v, data.taxable) })} />
        </Field>
        {(data.taxableBasis ?? 0) > data.taxable && <div className="lx-note warn">Basis is above the balance. The plan treats withdrawals as having no gain; lower it to at most {fmtFull(data.taxable)} unless you hold a loss.</div>}
        <div className="lx-note">Return, dividend yield and tax-exempt yield are household assumptions. Edit them under Assumptions.</div>
      </>
    );
  }
  if (account === 'traditional') {
    return (
      <>
        <Field label="Balance" hint="401(k), 403(b), traditional IRA"><Money ariaLabel="Pre-tax balance" value={data.traditional} onCommit={(traditional) => on({ traditional })} /></Field>
        <div className="lx-note">Required withdrawals start at {rmdStartAgeForDob(person.dob)}. Withdrawals before 59½ pay a 10% penalty unless the optimizer is allowed to use them.</div>
      </>
    );
  }
  if (account === 'roth') {
    const under = !past59Half(person.dob, age);
    return (
      <>
        <Field label="Balance"><Money ariaLabel="Roth balance" value={data.roth} onCommit={(roth) => on({ roth })} /></Field>
        {under ? (
          <Field label="Your contributions" hint="What you put in yourself, plus conversions older than 5 years. Before 59½ these come out penalty-free; growth does not. Blank treats every early Roth withdrawal as contributions.">
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}><Money ariaLabel="Roth contributions" placeholder="Not entered" value={data.rothBasis ?? NaN} onCommit={(rothBasis) => on({ rothBasis })} /></div>
              {data.rothBasis != null && <button type="button" className="lx-btn ghost" onClick={() => on({ rothBasis: undefined })}>Clear</button>}
            </div>
          </Field>
        ) : <div className="lx-note">Past 59½, Roth withdrawals are tax- and penalty-free.</div>}
      </>
    );
  }
  if (account === 'hsa') {
    const other = who === 'A' ? plan.portfolio.personB : plan.portfolio.personA;
    const sharedWith = other?.hsaCoverage === 'family' ? (who === 'A' ? plan.personB?.name : plan.personA.name) : undefined;
    const coverage = data.hsaCoverage ?? 'self';
    const max = hsaLimit(sharedWith ? 'family' : coverage, age, 1);
    const contrib = data.hsaContribution ?? 0;
    const payAge = plan.portfolio.hsaPolicy?.payMedicalFromAge ?? HSA_MEDICARE_AGE;
    return (
      <>
        <div className="lx-grid lx-g2">
          <Field label="Balance"><Money ariaLabel="HSA balance" value={data.hsa ?? 0} onCommit={(v) => on({ hsa: positive(v) })} /></Field>
          <Field label="Coverage"><Seg label="Coverage" value={coverage} options={[['self', 'Self'], ['family', 'Family']] as const} onChange={(c) => on({ hsaCoverage: c === 'self' ? undefined : c })} /></Field>
        </div>
        <Field label="Contribution per year" warn={contrib > max} hint={contrib > max ? `Above the limit. The plan caps it at ${fmtFull(max)}.` : `Limit ${fmtFull(max)}${age >= 55 ? ' incl. 55+ catch-up' : ''}${sharedWith ? ` · shared with ${sharedWith}` : ''}`}>
          <Money ariaLabel="HSA contribution" value={contrib} onCommit={(v) => on({ hsaContribution: positive(v) })} />
        </Field>
        <Field label="Unreimbursed receipts" hint="Past medical bills paid out of pocket that you can still claim tax-free"><Money ariaLabel="Receipts" value={data.hsaReceipts ?? 0} onCommit={(v) => on({ hsaReceipts: positive(v) })} /></Field>
        {person.retirementAge < HSA_MEDICARE_AGE && (
          <Check checked={data.hsaContribInRetirement === true} onChange={(v) => on({ hsaContribInRetirement: v ? true : undefined })}>Keep contributing after I retire, on an HSA-eligible plan, until 65. Lowers the income used for an ACA subsidy.</Check>
        )}
        <Group title="Household HSA rules" summary={payAge === 0 ? 'Pays always' : `Pays from ${payAge}`} open>
          <Field label="HSA pays medical bills from age" hint="Before that age bills are paid from other accounts and logged as receipts, so the HSA keeps growing.">
            <Select ariaLabel="Pay from age" value={payAge} options={[[0, 'Always'] as const, ...Array.from({ length: 21 }, (_, i) => [55 + i, `${55 + i}${55 + i === HSA_MEDICARE_AGE ? ' (default)' : ''}`] as const)]}
              onChange={(v) => setHsaPolicy(v === HSA_MEDICARE_AGE ? undefined : { payMedicalFromAge: v })} />
          </Field>
          <Field label="Expected return" hint="Blank follows the pre-tax return"><Pct ariaLabel="HSA return" value={asm.hsaReturn ?? asm.tradReturn} onCommit={(v) => setAssumptions({ hsaReturn: Math.abs(v - asm.tradReturn) < 1e-9 ? undefined : v })} /></Field>
        </Group>
        <button type="button" className="lx-btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => setHelp(true)}>Learn more about HSAs</button>
        {help && <LearnMoreModal topic={HSA_HELP} onClose={() => setHelp(false)} />}
      </>
    );
  }
  // saving
  const split = data.contribSplit;
  const sum = Math.round((split.taxable + split.traditional + split.roth) * 100);
  const spouse = who === 'A' ? plan.personB : plan.personA;
  const spousal = spousalWindow(person, spouse);
  const cap = law().iraContribLimit + ((spousal?.fromAge ?? 0) >= IRA_CATCHUP_AGE ? law().iraCatchup : 0);
  return (
    <>
      <Field label="Saved per year" hint={retired ? 'Already retired' : `Until retirement at ${person.retirementAge}`}>
        <Money ariaLabel="Annual contribution" value={retired ? 0 : data.annualContribution} disabled={retired} onCommit={(annualContribution) => on({ annualContribution })} />
      </Field>
      {!retired && <GrowthControl label="Saving grows" value={data.contribGrowth} inflation={asm.inflation} onChange={(contribGrowth) => on({ contribGrowth })} />}
      {!retired && (
        <Field label="Where it goes" warn={sum !== 100} hint={sum === 100 ? 'Adds up to 100%' : `Adds up to ${sum}%. It must total 100%.`}>
          <div className="lx-grid lx-g3">
            {(['taxable', 'traditional', 'roth'] as const).map((k) => (
              <div key={k}><div className="lbl" style={{ marginBottom: 4 }}>{k === 'traditional' ? 'Pre-tax' : k === 'taxable' ? 'Taxable' : 'Roth'}</div>
                <Pct ariaLabel={`${k} share`} digits={0} value={split[k]} min={0} max={1} onCommit={(v) => on({ contribSplit: { ...split, [k]: v } })} /></div>
            ))}
          </div>
        </Field>
      )}
      {spousal && (
        <Group title="Spousal IRA" summary={data.spousalContribution ? fmtK(data.spousalContribution) + '/yr' : 'Not used'} open={(data.spousalContribution ?? 0) > 0}>
          <Field label="Contribution per year" hint={`Ages ${spousal.fromAge}–${spousal.toAge - 1}, while ${spousal.spouseName} still works. Max ${fmtFull(cap)}.`}>
            <Money ariaLabel="Spousal IRA" value={data.spousalContribution ?? 0} max={cap} onCommit={(v) => on({ spousalContribution: Math.min(v, cap) })} />
          </Field>
          <Field label="Goes to"><Select ariaLabel="Spousal IRA target" disabled={(data.spousalContribution ?? 0) === 0} value={data.spousalTarget ?? 'traditional'} options={[['traditional', 'Traditional IRA'], ['roth', 'Roth IRA']] as const} onChange={(spousalTarget) => on({ spousalTarget })} /></Field>
        </Group>
      )}
    </>
  );
}

/** Years this person is retired while the spouse still works (calendar-year comparison, as on /inputs). */
function spousalWindow(self: { dob: string; retirementAge: number }, spouse?: { dob: string; retirementAge: number; name: string }) {
  if (!spouse) return undefined;
  const selfYears = self.retirementAge - exactAgeFromDob(self.dob);
  const spouseYears = spouse.retirementAge - exactAgeFromDob(spouse.dob);
  if (spouseYears <= selfYears) return undefined;
  return { spouseName: spouse.name || 'your spouse', fromAge: self.retirementAge, toAge: self.retirementAge + (spouseYears - selfYears) };
}

function TipsEditor({ plan }: { plan: SavedPlan }) {
  const setTipsLadder = usePlanStore((s) => s.setTipsLadder);
  const A = plan.personA;
  return (
    <>
      <div className="lx-note">This reuses today's ladder editor (paste, rung table, builder) unchanged. It gets restyled with the rest of the system.</div>
      <div className="lx-legacy">
        <TipsLadderCard portfolio={plan.portfolio} nameA={A.name || 'Person A'} nameB={plan.portfolio.personB ? plan.personB?.name || 'Person B' : undefined}
          startYear={asOfYear()} ageA={calendarYearAge(A.dob)} retireAgeA={A.retirementAge} ssClaimAgeA={A.ssClaimAge} onChange={setTipsLadder} />
      </div>
    </>
  );
}

function AcaEditor({ plan }: { plan: SavedPlan }) {
  const setAssumptions = usePlanStore((s) => s.setAssumptions);
  const asm = plan.assumptions, A = plan.personA, B = plan.personB;
  return (
    <>
      <Check checked={asm.modelACA} onChange={(modelACA) => setAssumptions({ modelACA })}>Model marketplace premiums between retirement and Medicare</Check>
      {asm.modelACA ? (
        <>
          <Check checked={asm.acaNoSubsidy} onChange={(acaNoSubsidy) => setAssumptions({ acaNoSubsidy })}>No subsidy (COBRA, retiree cover, or income above the subsidy range)</Check>
          <div className="lx-grid lx-g2">
            <Field label="Premium per person" hint={asm.acaNoSubsidy ? 'Full cost, today’s dollars' : 'Benchmark silver plan; subsidy set by income'}><Money ariaLabel="ACA premium" value={asm.acaBenchmarkPremium} onCommit={(acaBenchmarkPremium) => setAssumptions({ acaBenchmarkPremium })} /></Field>
            {!asm.acaNoSubsidy && <Field label="Household size"><Int ariaLabel="Household size" value={asm.acaHouseholdSize} min={1} max={8} onCommit={(acaHouseholdSize) => setAssumptions({ acaHouseholdSize })} /></Field>}
          </div>
          <div className="lx-grid lx-g2">
            <Field label={`${A.name || 'Person A'} joins at`} hint={`Default: retirement (${A.retirementAge})`}><Int ariaLabel="ACA start age A" value={asm.acaStartAgeA ?? A.retirementAge} min={40} max={64} onCommit={(acaStartAgeA) => setAssumptions({ acaStartAgeA })} /></Field>
            {B && <Field label={`${B.name || 'Person B'} joins at`} hint={`Default: retirement (${B.retirementAge})`}><Int ariaLabel="ACA start age B" value={asm.acaStartAgeB ?? B.retirementAge} min={40} max={64} onCommit={(acaStartAgeB) => setAssumptions({ acaStartAgeB })} /></Field>}
          </div>
          <div className="lx-note">Leave premiums out of your expenses; the plan adds them each year from your projected income.</div>
        </>
      ) : <p className="muted">Off: no pre-Medicare premiums are added.</p>}
    </>
  );
}

function Coverage() {
  return (
    <div className="lx-cov">
      <p className="muted" style={{ marginBottom: 10 }}>Every input on today's Inputs page and where it lives here. Items marked → Strategy move to the next screen.</p>
      <table>
        <thead><tr><th>Field</th><th>Lives in</th></tr></thead>
        <tbody>{COVERAGE.map(([f, w]) => <tr key={f}><td>{f}</td><td>{w}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function Footer({ onDelete }: { onDelete: () => void }) {
  return <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}><button type="button" className="lx-btn danger" onClick={onDelete}>Delete</button></div>;
}
