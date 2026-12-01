import type { ExpenseStream } from '../schemas/plan';
import { expenseSplit, nothingToScale } from '../engine/fixedExpenses';
import { fmtK } from '../lib/format';

/** Per-row padlock for an expense amount (P7.0a): locked rows keep their amount when Max Spending or
 *  the What-If spending slider sets total spending. */
export function AmountLock({ locked, onToggle }: { locked: boolean; onToggle: () => void }) {
  const title = locked
    ? 'Locked: Max Spending and the spending slider won\'t change this amount (inflation still applies). Click to unlock.'
    : 'Lock amount: Max Spending and the spending slider won\'t change it (inflation still applies).';
  return (
    <button
      type="button"
      aria-label="Lock amount"
      aria-pressed={locked}
      title={title}
      onClick={onToggle}
      style={{
        flexShrink: 0, width: 22, height: 22, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer',
        color: locked ? 'var(--gold)' : 'var(--text-muted)', opacity: locked ? 1 : 0.55, display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="3" y="7" width="10" height="7.5" rx="1.5" fill={locked ? 'currentColor' : 'none'} />
        <path d={locked ? 'M5 7V5a3 3 0 0 1 6 0v2' : 'M5 7V5a3 3 0 0 1 5.8-1'} strokeLinecap="round" />
      </svg>
    </button>
  );
}

/** Max Spending goal card note (P7.0a): what the goal adjusts when rows are locked. Nothing when none are. */
export function MaxSpendLockNote({ streams }: { streams: readonly ExpenseStream[] }) {
  if (nothingToScale(streams)) {
    return <span style={{ fontSize: 11.5, color: 'var(--warning, #b45309)' }}>Every expense row is locked: nothing to adjust</span>;
  }
  const { locked } = expenseSplit(streams);
  if (locked <= 0) return null;
  const adjusted = streams.filter((e) => e.fixedAmount !== true && e.annualAmount > 0).length;
  return (
    <span style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
      Adjusts {adjusted} {adjusted === 1 ? 'row' : 'rows'} · 🔒 {fmtK(locked)}/yr locked
    </span>
  );
}

