import { palette, fmtFull } from './setup';
import type { ProjectionRow } from '../../engine/projection';
import { buildSankeyFlows } from './sankeyFlows';
import { spreadLabels } from './sankeyLabels';

interface Props {
  row: ProjectionRow;
  real?: boolean;
  height?: number;
}

/**
 * Lightweight custom-SVG cash-flow sankey for a single year.
 * Sources (left) → Uses (right). Ribbon widths ∝ $ amount.
 * The ledger itself is built in `sankeyFlows.ts`; this component only lays it out.
 */
export default function CashFlowSankey({ row, real = true, height = 320 }: Props) {
  const { sources, uses, links } = buildSankeyFlows(row, real);

  const totalIn = sources.reduce((s, n) => s + n.value, 0);
  const totalOut = uses.reduce((s, n) => s + n.value, 0);

  const width = 1000;
  const padding = 16;
  /** Horizontal room each side for labels; the viewBox holds them so nothing clips. */
  const gutter = 170;
  const nodeWidth = 14;
  const usableH = height - padding * 2;
  const gap = 6;

  // Both columns share one scale so a balanced ledger reads as two equal stacks.
  const columnTotal = Math.max(totalIn, totalOut, 1);
  const layoutColumn = <T extends { value: number }>(nodes: T[], x: number) => {
    let y = padding;
    const maxCount = Math.max(sources.length, uses.length);
    const totalGap = gap * Math.max(0, maxCount - 1);
    const px = (usableH - totalGap) / columnTotal;
    return nodes.map((n) => {
      const h = n.value * px;
      const node = { ...n, x, y, h };
      y += h + gap;
      return node;
    });
  };

  const left = layoutColumn(sources, gutter);
  const right = layoutColumn(uses, width - gutter - nodeWidth);
  const rightById = new Map(right.map((n) => [n.id, n]));

  const linksBySource = new Map<string, typeof links>();
  for (const l of links) linksBySource.set(l.source, [...(linksBySource.get(l.source) ?? []), l]);

  const ribbons: Array<{ d: string; color: string; opacity: number; key: string; tip: string }> = [];
  const rightOffsets = new Map(right.map((n) => [n.id, 0]));
  const x2 = width - gutter - nodeWidth;
  for (const src of left) {
    let srcOffset = 0;
    const px = src.value > 0 ? src.h / src.value : 0;
    for (const t of linksBySource.get(src.id) ?? []) {
      const dstNode = rightById.get(t.target);
      if (!dstNode) continue;
      const ribbonH = t.amount * px;
      const srcY = src.y + srcOffset;
      const srcY2 = srcY + ribbonH;
      const used = rightOffsets.get(t.target)!;
      const dstY = dstNode.y + used;
      const dstY2 = dstY + ribbonH;
      rightOffsets.set(t.target, used + ribbonH);
      srcOffset += ribbonH;

      const x1 = src.x + nodeWidth;
      const cx = (x1 + x2) / 2;
      const d = `M ${x1} ${srcY} C ${cx} ${srcY}, ${cx} ${dstY}, ${x2} ${dstY} L ${x2} ${dstY2} C ${cx} ${dstY2}, ${cx} ${srcY2}, ${x1} ${srcY2} Z`;
      ribbons.push({ d, color: src.color, opacity: 0.35, key: `${src.id}-${t.target}`, tip: `${src.label} → ${dstNode.label}: ${fmtFull(t.amount)}` });
    }
  }

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" style={{ width: '100%', height }}>
        {ribbons.map((r) => (
          <path key={r.key} data-flow={r.key} d={r.d} fill={r.color} opacity={r.opacity}>
            <title>{r.tip}</title>
          </path>
        ))}
        {left.map((n) => (
          <rect key={n.id} x={n.x} y={n.y} width={nodeWidth} height={n.h} fill={n.color} rx={2}>
            <title>{`${n.label}: ${fmtFull(n.value)}`}</title>
          </rect>
        ))}
        {right.map((n) => (
          <rect key={n.id} x={n.x} y={n.y} width={nodeWidth} height={n.h} fill={n.color} rx={2}>
            <title>{'note' in n && n.note ? `${n.label}: ${fmtFull(n.value)}\n${n.note}` : `${n.label}: ${fmtFull(n.value)}`}</title>
          </rect>
        ))}
        {columnLabels(left, gutter, 'end', height)}
        {columnLabels(right, width - gutter, 'start', height)}
      </svg>
      <div style={{ fontSize: 10, color: palette.textMuted, lineHeight: 1.5, marginTop: 6 }}>
        Tax ribbons share the year's tax bill among the money sources. Money taken from the
        brokerage account to pay tax goes straight to the tax bars. The rest of the bill is
        split by how much taxable income each source adds, so Roth withdrawals never feed a
        tax bar. The Roth conversion and one-time money move between accounts and carry no tax.
      </div>
    </div>
  );
}

/** Bars at least this tall get a two-line label (name over amount); thinner ones get one line. */
const TWO_LINE_MIN_H = 24;
const LABEL_OFFSET = 8;

/**
 * Labels for one column. Every bar is labelled: labels of thin bars that would collide are
 * spread apart, and a leader line joins any label that moved off its bar's midpoint.
 * `edge` is the column's outer x (the side the labels sit on).
 */
function columnLabels(
  all: ReadonlyArray<{ id: string; label: string; value: number; y: number; h: number }>,
  edge: number,
  anchor: 'start' | 'end',
  height: number,
) {
  // An amount that rounds to $0 draws no visible bar; a "$0" label would only add clutter.
  const nodes = all.filter((n) => Math.round(n.value) !== 0);
  const sizes = nodes.map((n) => (n.h >= TWO_LINE_MIN_H ? 26 : 13));
  const centers = spreadLabels(nodes.map((n, i) => ({ anchor: n.y + n.h / 2, size: sizes[i] })), 2, height - 2);
  const dir = anchor === 'end' ? -1 : 1;
  const tx = edge + dir * LABEL_OFFSET;
  return nodes.map((n, i) => {
    const mid = n.y + n.h / 2;
    const cy = centers[i];
    const moved = Math.abs(cy - mid) > 1;
    const twoLine = sizes[i] === 26;
    return (
      <g key={`label-${n.id}`} data-label={n.id}>
        {moved && (
          <line x1={edge + dir} y1={mid} x2={tx - dir * 2} y2={cy}
            stroke={palette.textMuted} strokeWidth={0.75} opacity={0.7} />
        )}
        {twoLine ? (
          <>
            <text x={tx} y={cy - 6} fontSize={11} textAnchor={anchor} dominantBaseline="middle" fill="#0d1b2e">{n.label}</text>
            <text x={tx} y={cy + 8} fontSize={10} textAnchor={anchor} dominantBaseline="middle" fill={palette.textMuted}>{fmtFull(n.value)}</text>
          </>
        ) : (
          <text x={tx} y={cy} fontSize={10} textAnchor={anchor} dominantBaseline="middle" fill="#0d1b2e">
            {n.label}
            <tspan fill={palette.textMuted}>{` ${fmtFull(n.value)}`}</tspan>
          </text>
        )}
      </g>
    );
  });
}
