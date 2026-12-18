import { Line } from 'react-chartjs-2';
import type { ChartOptions, ChartData } from 'chart.js';
import { palette, fmtCompact, fmtFull, indexInteraction } from './setup';
import { useAgeAxis } from './useAgeAxis';
import { estMark, law } from '../../engine/law';
import type { ProjectionResult } from '../../engine/projection';

interface Props {
  proj: ProjectionResult;
  height?: number;
  /** Show real (today's $) values instead of nominal. */
  real?: boolean;
}

const TIER_COLORS = [palette.warning, palette.danger, '#7a1d12', '#4b0082'];

export default function IrmaaMagiLine({ proj, height = 280, real = true }: Props) {
  const age = useAgeAxis();
  const all = proj.rows;
  const rows = all.filter((r) => r.ageA >= 60);
  const labels = rows.map((r) => r.ageA);
  const scale = (n: number, inf: number) => (real ? n / inf : n);
  // Year t's MAGI sets the premium in t+2, against tiers indexed to t+2 (engine: annualIRMAACost).
  // Past the plan's end, extend with the last year's inflation step.
  const lastStep = all.length > 1 ? all[all.length - 1].inflationFactor / all[all.length - 2].inflationFactor : 1;
  const skipped = all.length - rows.length;
  const premiumYearFactor = (k: number) => {
    const j = skipped + k + 2;
    if (j < all.length) return all[j].inflationFactor;
    return all[all.length - 1].inflationFactor * lastStep ** (j - (all.length - 1));
  };

  const l = law();
  const est = estMark(l, 'irmaaTiersMFJ', 'irmaaTiersSingle');
  const tierDatasets = [0, 1, 2, 3].map((i) => ({
    label: `IRMAA Tier ${i + 1}${est}`,
    data: rows.map((r, k) => {
      const tiers = r.filingStatus === 'MFJ' ? l.irmaaTiersMFJ : l.irmaaTiersSingle;
      return scale(tiers[i].magiTop * premiumYearFactor(k), r.inflationFactor);
    }),
    borderColor: TIER_COLORS[i],
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderDash: [6, 4],
    pointRadius: 0,
    tension: 0,
  }));

  const data: ChartData<'line'> = {
    labels,
    datasets: [
      {
        label: 'MAGI',
        data: rows.map((r) => scale(r.magi + r.exemptInterest, r.inflationFactor)),
        borderColor: palette.navy,
        backgroundColor: palette.navy + '22',
        fill: true,
        pointRadius: 0,
        borderWidth: 2,
        tension: 0.25,
      },
      ...tierDatasets,
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: indexInteraction,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          title: age.tooltipTitle,
          label: (item) => {
            const label = item.dataset.label ?? '';
            return `${label}: ${fmtFull(item.parsed.y ?? 0)}`;
          },
        },
      },
    },
    scales: {
      y: {
        ticks: { callback: (v) => fmtCompact(Number(v)) },
        grid: { color: palette.borderLight },
      },
      x: { grid: { display: false }, ticks: age.ticks, title: age.title() },
    },
  };

  return (
    <div style={{ position: 'relative', height }}>
      <Line data={data} options={options} plugins={[age.plugin]} />
    </div>
  );
}
