import { useId, type ReactNode } from 'react';
import { NumberInput } from '../components/inputs/NumberInput';
import { resolveGrowthRate, type EndRule, type GrowthRate } from '../schemas/plan';
import { fmtPct } from '../lib/format';

/** Lab primitives. Every value control commits through NumberInput, so typing behaves exactly as on /inputs. */

export function Field({ label, hint, warn, children, id }: { label: ReactNode; hint?: ReactNode; warn?: boolean; children: ReactNode; id?: string }) {
  return (
    <div className="lx-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <div className={`hint${warn ? ' warn' : ''}`}>{hint}</div>}
    </div>
  );
}

type NumProps = { value: number; onCommit: (v: number) => void; min?: number; max?: number; disabled?: boolean; id?: string; ariaLabel?: string; placeholder?: string };

export function Money({ prefix = '$', ...p }: NumProps & { prefix?: string }) {
  return (
    <div className="lx-inp"><span>{prefix}</span>
      <NumberInput value={p.value} onCommit={p.onCommit} min={p.min ?? 0} max={p.max} disabled={p.disabled} id={p.id} ariaLabel={p.ariaLabel} placeholder={p.placeholder} />
    </div>
  );
}

export function Pct({ digits = 1, ...p }: NumProps & { digits?: number }) {
  return (
    <div className="lx-inp">
      <NumberInput value={p.value} onCommit={p.onCommit} scale={100} digits={digits} min={p.min} max={p.max} disabled={p.disabled} id={p.id} ariaLabel={p.ariaLabel} />
      <span>%</span>
    </div>
  );
}

export function Int({ suffix, ...p }: NumProps & { suffix?: string }) {
  return (
    <div className="lx-inp">
      <NumberInput value={p.value} onCommit={(v) => p.onCommit(Math.round(v))} digits={0} min={p.min} max={p.max} disabled={p.disabled} id={p.id} ariaLabel={p.ariaLabel} />
      {suffix && <span>{suffix}</span>}
    </div>
  );
}

export function Text({ value, onChange, id, ariaLabel }: { value: string; onChange: (v: string) => void; id?: string; ariaLabel?: string }) {
  return (
    <div className="lx-inp"><input className="txt" type="text" id={id} aria-label={ariaLabel} value={value} onChange={(e) => onChange(e.target.value)} /></div>
  );
}

export function Select<T extends string | number>({ value, options, onChange, id, ariaLabel, disabled }: {
  value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; id?: string; ariaLabel?: string; disabled?: boolean;
}) {
  return (
    <select className="lx-sel" id={id} aria-label={ariaLabel} value={String(value)} disabled={disabled}
      onChange={(e) => { const hit = options.find(([v]) => String(v) === e.target.value); if (hit) onChange(hit[0]); }}>
      {options.map(([v, l]) => <option key={String(v)} value={String(v)}>{l}</option>)}
    </select>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="lx-seg" role="group" aria-label={label}>
      {options.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="lx-check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>
  );
}

export function Group({ title, summary, open, children }: { title: string; summary?: ReactNode; open?: boolean; children: ReactNode }) {
  return (
    <details className="lx-group" open={open}>
      <summary>{title}{summary != null && <span className="s">{summary}</span>}</summary>
      <div className="in">{children}</div>
    </details>
  );
}

export function Panel({ id, title, meta, end, children }: { id?: string; title: string; meta?: ReactNode; end?: ReactNode; children: ReactNode }) {
  return (
    <section className="lx-panel" id={id} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="lx-ph"><h2 id={id ? `${id}-h` : undefined}>{title}</h2>{meta && <span className="meta">{meta}</span>}{end && <div className="end">{end}</div>}</div>
      <div className="lx-pb">{children}</div>
    </section>
  );
}

/** How a stream grows each year: with CPI, CPI plus or minus a spread, or a fixed rate. */
export function GrowthControl({ value, inflation, onChange, label }: { value: GrowthRate; inflation: number; onChange: (g: GrowthRate) => void; label: string }) {
  const id = useId();
  const resolved = resolveGrowthRate(value, inflation);
  return (
    <Field id={id} label={label} hint={value.mode === 'cpi' ? `Currently ${fmtPct(inflation)} a year` : `Resolves to ${fmtPct(resolved)} a year`}>
      <div className="lx-grid lx-g2">
        <Select id={id} value={value.mode} onChange={(mode) => onChange(mode === 'cpi' ? { mode } : mode === 'offset' ? { mode, delta: 0 } : { mode, rate: Number(resolved.toFixed(3)) })}
          options={[['cpi', 'With inflation'], ['offset', 'Inflation ±'], ['fixed', 'Fixed rate']] as const} />
        {value.mode === 'offset' && <Pct ariaLabel={`${label} spread`} value={value.delta} onCommit={(delta) => onChange({ mode: 'offset', delta })} />}
        {value.mode === 'fixed' && <Pct ariaLabel={`${label} rate`} value={value.rate} onCommit={(rate) => onChange({ mode: 'fixed', rate })} />}
      </div>
    </Field>
  );
}

/** When a stream stops. Ages are in the owner's frame (Person A's for Household rows). */
export function EndControl({ end, startAge, onChange }: { end: EndRule; startAge: number; onChange: (e: EndRule) => void }) {
  const id = useId();
  return (
    <Field id={id} label="Ends" hint={end.mode === 'years' ? `Last payment at ${startAge + end.n - 1}` : end.mode === 'lastSurvivor' ? 'When the last of you dies' : end.mode === 'life' ? "At the owner's plan-through age" : undefined}>
      <div className="lx-grid lx-g2">
        <Select id={id} value={end.mode} onChange={(mode) => onChange(mode === 'age' ? { mode, age: end.mode === 'age' ? end.age : startAge + 25 } : mode === 'years' ? { mode, n: end.mode === 'years' ? end.n : 20 } : { mode })}
          options={[['age', 'At age'], ['years', 'After N years'], ['life', "Owner's lifetime"], ['lastSurvivor', 'Last survivor']] as const} />
        {end.mode === 'age' && <Int ariaLabel="End age" value={end.age} min={0} max={115} onCommit={(age) => onChange({ mode: 'age', age })} />}
        {end.mode === 'years' && <Int ariaLabel="Number of years" value={end.n} min={1} max={60} suffix="yrs" onCommit={(n) => onChange({ mode: 'years', n })} />}
      </div>
    </Field>
  );
}
