import { Chart } from 'react-chartjs-2';
import type { ChartOptions, ChartData } from 'chart.js';
import { palette, fmtCompact, fmtFull } from './setup';
import { useAgeAxis } from './useAgeAxis';
import type { ProjectionResult } from '../../engine/projection';

interface Props {
  proj: ProjectionResult;
  real?: boolean;
  height?: number;
}

/** Dual-axis: state tax bars (left $) + effective state rate line (right %). */
export default function StateTaxDrag({ proj, real = true, height = 220 }: Props) {
  const age = useAgeAxis();
  const rows = proj.rows;
  const labels = rows.map((r) => r.ageA);
  const scale = (n: number, inf: number) => (real ? n / inf : n);
  // The engine reports a bracket rate only for flat-rate states; for a bracketed state (NY) the field
  // is 0 in every taxed year, so the line would read as a 0% bracket. Omit it then (PS.6).
  const hasBracketRate = rows.some((r) => r.stateMarginalRate > 0);

  const data: ChartData<'bar' | 'line'> = {
    labels,
    datasets: [
      {
        type: 'bar' as const,
        label: 'State Tax Paid',
        data: rows.map((r) => scale(r.stateTaxAmt, r.inflationFactor)),
        backgroundColor: palette.warning + 'aa',
        borderColor: palette.warning,
        borderWidth: 1,
        yAxisID: 'y',
      },
      {
        type: 'line' as const,
        label: 'Effective State Rate',
        data: rows.map((r) => {
          const income = r.ordIncome + r.ltcg;
          return income > 0 ? +((r.stateTaxAmt / income) * 100).toFixed(2) : 0;
        }),
        borderColor: palette.gold,
        backgroundColor: palette.gold,
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.25,
        yAxisID: 'y1',
        fill: false,
      },
      ...(!hasBracketRate ? [] : [{
        type: 'line' as const,
        label: 'State Bracket Rate',
        data: rows.map((r) => +(r.stateMarginalRate * 100).toFixed(2)),
        borderColor: palette.incomeOther,
        backgroundColor: palette.incomeOther,
        borderWidth: 2,
        pointRadius: 0,
        tension: 0,
        yAxisID: 'y1',
        fill: false,
      }]),
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          title: age.tooltipTitle,
          label: (item) => {
            const v = item.parsed.y ?? 0;
            return item.dataset.yAxisID === 'y1'
              ? `${item.dataset.label}: ${v.toFixed(2)}%`
              : `${item.dataset.label}: ${fmtFull(v)}`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: age.ticks, title: age.title() },
      y: {
        position: 'left',
        ticks: { callback: (v) => fmtCompact(Number(v)) },
        grid: { color: palette.borderLight },
      },
      y1: {
        position: 'right',
        ticks: { callback: (v) => `${Number(v).toFixed(1)}%` },
        grid: { display: false },
        min: 0,
      },
    },
  };

  return (
    <div style={{ position: 'relative', height }}>
      <Chart type="bar" data={data as ChartData<'bar'>} options={options} plugins={[age.plugin]} />
    </div>
  );
}
