import { useNavigate } from 'react-router-dom';
import { usePlanStore } from '../store/usePlanStore';
import { balancesYear } from '../engine/strategy/savedPlan';
import { asOfYear } from '../engine/asOf';

/**
 * Balances-freshness notice (2027 law-year plan, D6): shown when the stored Jan 1 balances are from an
 * earlier year than the session's. Never blocks anything. Editing any balance or "Balances are current"
 * clears it. `linkToInputs` adds an "Update balances" button for pages other than /inputs.
 */
export default function BalancesNotice({ linkToInputs = false }: { linkToInputs?: boolean }) {
  const plan = usePlanStore((s) => s.plan);
  const markBalancesCurrent = usePlanStore((s) => s.markBalancesCurrent);
  const navigate = useNavigate();
  const from = balancesYear(plan);
  const now = asOfYear();
  if (from >= now) return null;

  return (
    <div role="status" data-testid="balances-notice" style={{
      background: '#fff8e1', border: '1px solid #f59e0b', borderRadius: 8,
      padding: '8px 14px', marginBottom: 12, color: '#78350f',
      display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', fontSize: 13, lineHeight: 1.5,
    }}>
      <span style={{ flex: 1, minWidth: 220 }}>
        <strong>Your balances are from Jan 1, {from}.</strong> Update them to Jan 1, {now}.
      </span>
      {linkToInputs && (
        <button className="btn btn-gold" onClick={() => navigate('/inputs')}>Update balances</button>
      )}
      <button className="btn btn-outline" onClick={markBalancesCurrent}>Balances are current</button>
    </div>
  );
}
