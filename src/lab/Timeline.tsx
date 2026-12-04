import { useState, type CSSProperties } from 'react';
import type { SavedPlan } from '../schemas/savedPlan';
import type { LumpSumEvent } from '../schemas/plan';
import { INCOME_TEMPLATES, EXPENSE_TEMPLATES } from '../engine/streamTemplates';
import { rmdStartAgeForDob } from '../engine/rmd';
import { fmtK } from '../lib/format';
import { usePlanStore } from '../store/usePlanStore';
import { frameFor, endAge, sameSel, INCOME_TYPE_COLOR, CATEGORY_COLOR, BUCKET_LABEL, type Selection } from './model';

/** The plan's money in and out on one age axis: every income stream, expense and one-time event is a
 *  bar or pin you can select. Replaces the three wide tables; the inspector holds each row's fields. */
export function Timeline({ plan, sel, onSelect }: { plan: SavedPlan; sel: Selection; onSelect: (s: Selection) => void }) {
  const f = frameFor(plan);
  const span = Math.max(1, f.end - f.ageA0);
  const x = (ageA: number) => `${((Math.min(Math.max(ageA, f.ageA0), f.end + 1) - f.ageA0) / (span + 1)) * 100}%`;
  const w = (a: number, b: number) => `${((Math.min(b, f.end) + 1 - Math.max(a, f.ageA0)) / (span + 1)) * 100}%`;
  const A = plan.personA, B = plan.personB;
  const nameA = A.name || 'Person A', nameB = B?.name || 'Person B';

  const marks: { age: number; label: string; major?: boolean }[] = [
    { age: A.retirementAge, label: `${nameA} retires`, major: true },
    ...(B ? [{ age: B.retirementAge + f.gap, label: `${nameB} retires`, major: true }] : []),
    { age: 65, label: 'Medicare' },
    { age: rmdStartAgeForDob(A.dob), label: 'RMDs' },
  ].filter((m) => m.age > f.ageA0 && m.age <= f.end).sort((p, q) => p.age - q.age);
  // Stagger labels that would overlap: a mark moves down a row when the previous one is within 6 years.
  const rowOf: number[] = [];
  marks.forEach((m, i) => { rowOf[i] = i > 0 && m.age - marks[i - 1].age < 6 ? (rowOf[i - 1] + 1) % 3 : 0; });
  const headRows = Math.max(1, ...rowOf.map((r) => r + 1));

  const ticks: number[] = [];
  const step = span > 40 ? 5 : span > 20 ? 5 : 2;
  for (let a = Math.ceil(f.ageA0 / step) * step; a <= f.end; a += step) ticks.push(a);

  const incomeTotal = plan.incomeStreams.reduce((s, r) => s + r.annualAmount, 0);
  const expenseTotal = plan.expenseStreams.reduce((s, r) => s + r.annualAmount, 0);
  const events = plan.lumpSumEvents ?? [];

  // Bars shorter than ~a fifth of the axis carry their label outside, to the right.
  const bar = (key: string, s: Selection, from: number, to: number, color: string, label: string, amt: string, extra?: string) => {
    const short = (Math.min(to, f.end) - Math.max(from, f.ageA0) + 1) / (span + 1) < 0.2;
    const text = <><span className="clip">{label}</span><span className="amt">{amt}</span>{extra && <span aria-hidden>{extra}</span>}</>;
    return (
      <div className="lx-row" key={key}>
        <button type="button" className="lx-bar" aria-pressed={sameSel(sel, s)} onClick={() => onSelect(s)} aria-label={`${label}, ${amt}, ages ${from} to ${to}`}
          style={{ left: x(from), width: w(from, to), '--bar': color } as CSSProperties}
          title={`${label} · ${amt} · ages ${from}–${to}${extra ? ` · ${extra}` : ''}`}>
          {!short && text}
        </button>
        {short && <span className="lx-bar-out" style={{ left: `calc(${x(from)} + ${w(from, to)} + 8px)` }}>{text}</span>}
      </div>
    );
  };

  return (
    <div className="lx-tl" role="region" aria-label="Plan timeline">
      <div className="lx-tl-in">
        <div className="lx-axis" aria-hidden>
          {ticks.map((a) => (
            <span key={a} className="t" style={{ left: `calc(${x(a)} + ${50 / (span + 1)}%)` }}>{a}</span>
          ))}
          {B && ticks.map((a) => (
            <span key={`b${a}`} className="t b" style={{ left: `calc(${x(a)} + ${50 / (span + 1)}%)` }}>{a - f.gap}</span>
          ))}
        </div>
        <div className="lx-marks" aria-hidden>
          {marks.map((m, i) => <div key={m.label} className={`lx-mark${m.major ? ' major' : ''}`} style={{ left: x(m.age) }}><span style={{ top: 2 + rowOf[i] * 15 }}>{m.label}</span></div>)}
        </div>
        <div className="lx-marks-head" style={{ height: 8 + headRows * 15 }} />

        <Lane title="Money in" total={`${fmtK(incomeTotal)}/yr`} add={<AddMenu kind="income" plan={plan} onAdded={onSelect} />}>
          {plan.incomeStreams.length === 0 && <Empty text="No income yet. Add Social Security, a pension or an annuity." />}
          {plan.incomeStreams.map((s) => {
            const from = f.toA(s.whose, s.startAge), to = f.toA(s.whose, endAge(s.end, s.startAge, s.whose, plan, f));
            return bar(s.id, { kind: 'income', id: s.id }, from, to, INCOME_TYPE_COLOR[s.type], s.description || 'Income', `${fmtK(s.annualAmount)}`, whoTag(s.whose, nameA, nameB, !!B));
          })}
        </Lane>

        <Lane title="Money out" total={`${fmtK(expenseTotal)}/yr`} add={<AddMenu kind="expense" plan={plan} onAdded={onSelect} />}>
          {plan.expenseStreams.length === 0 && <Empty text="No spending yet. Start with core household spending." />}
          {plan.expenseStreams.map((s) => {
            const from = f.toA(s.whose, s.startAge), to = f.toA(s.whose, endAge(s.end, s.startAge, s.whose, plan, f));
            return bar(s.id, { kind: 'expense', id: s.id }, from, to, CATEGORY_COLOR[s.category ?? 'general'], s.description || 'Expense', fmtK(s.annualAmount), s.fixedAmount ? '🔒' : undefined);
          })}
        </Lane>

        <Lane title="One-time" total={events.length ? `${events.length} event${events.length === 1 ? '' : 's'}` : ''} add={<AddMenu kind="event" plan={plan} onAdded={onSelect} />}>
          {events.length === 0 ? <Empty text="Home sale, inheritance, insurance payout…" /> : (
            <div className="lx-row" style={{ height: 30 }}>
              {events.map((e) => {
                const at = f.toA(e.whose, e.age), s: Selection = { kind: 'event', id: e.id };
                return (
                  <span key={e.id}>
                    <button type="button" className="lx-pin" aria-pressed={sameSel(sel, s)} aria-label={`${e.description}, ${BUCKET_LABEL[e.bucket]}, age ${e.age}`}
                      style={{ left: `calc(${x(at)} + ${50 / (span + 1)}%)` }} onClick={() => onSelect(s)} title={`${e.description} · ${fmtK(e.amount)} · ${BUCKET_LABEL[e.bucket]}`} />
                    <span className="lx-pin-l" style={{ left: `calc(${x(at)} + ${50 / (span + 1)}% + 14px)` }}>{e.description} <span className="num muted">{fmtK(e.amount)}</span></span>
                  </span>
                );
              })}
            </div>
          )}
        </Lane>
      </div>
    </div>
  );
}

/** Ids for new rows; called only from click handlers. */
const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const whoTag = (whose: 'A' | 'B' | 'Household', a: string, b: string, hasB: boolean) =>
  hasB ? (whose === 'A' ? a : whose === 'B' ? b : 'Both') : undefined;

function Lane({ title, total, add, children }: { title: string; total: string; add: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="lx-lane">
      <div className="lx-lane-h"><b>{title}</b>{total && <span className="tot">{total}</span>}{add}</div>
      <div className="lx-lane-b">{children}</div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="muted" style={{ fontSize: 'var(--fs-xs)', padding: '6px 0' }}>{text}</div>;
}

function AddMenu({ kind, plan, onAdded }: { kind: 'income' | 'expense' | 'event'; plan: SavedPlan; onAdded: (s: Selection) => void }) {
  const [open, setOpen] = useState(false);
  const addIncome = usePlanStore((s) => s.addIncomeStream);
  const addExpense = usePlanStore((s) => s.addExpenseStream);
  const addEvent = usePlanStore((s) => s.addLumpSumEvent);
  const ctx = { retirementAge: plan.personA.retirementAge, planThroughAge: plan.personA.planThroughAge };
  const pick = (id: string, label: string) => {
    setOpen(false);
    if (kind === 'event') {
      const ev = { id: newId('lump'), description: label, whose: 'Household' as const, bucket: id as LumpSumEvent['bucket'], age: plan.personA.retirementAge, amount: 0 };
      addEvent(ev); onAdded({ kind: 'event', id: ev.id });
    } else if (kind === 'income') {
      const s = INCOME_TEMPLATES.find((t) => t.id === id)!.make(ctx); addIncome(s); onAdded({ kind: 'income', id: s.id });
    } else {
      const s = EXPENSE_TEMPLATES.find((t) => t.id === id)!.make(ctx); addExpense(s); onAdded({ kind: 'expense', id: s.id });
    }
  };
  const items: { id: string; label: string; hint: string }[] = kind === 'income' ? INCOME_TEMPLATES : kind === 'expense' ? EXPENSE_TEMPLATES
    : (Object.keys(BUCKET_LABEL) as (keyof typeof BUCKET_LABEL)[]).map((b) => ({ id: b, label: BUCKET_LABEL[b], hint: b === 'taxable' ? 'Home sale, insurance payout, gift' : 'Must be emptied within 10 years' }));
  return (
    <div className="lx-addmenu">
      <button type="button" className="lx-btn sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>+ Add</button>
      {open && (
        <div role="menu" onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
          {items.map((t) => <button key={t.id} role="menuitem" type="button" onClick={() => pick(t.id, t.label)}>{t.label}<small>{t.hint}</small></button>)}
        </div>
      )}
    </div>
  );
}

