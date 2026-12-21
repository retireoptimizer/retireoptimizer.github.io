/**
 * Label placement for one sankey column. Each label wants to sit centred on its bar; labels that
 * would overlap are pushed apart (forward pass down, backward pass back up inside the bounds),
 * so every bar keeps a label however thin it is. Items must be in top-to-bottom bar order.
 * Returns each label's centre y.
 */
export function spreadLabels(
  items: ReadonlyArray<{ anchor: number; size: number }>,
  min: number,
  max: number,
  gap = 2,
): number[] {
  const tops = items.map((it) => it.anchor - it.size / 2);
  for (let i = 0; i < tops.length; i++) {
    const floor = i === 0 ? min : tops[i - 1] + items[i - 1].size + gap;
    tops[i] = Math.max(tops[i], floor);
  }
  for (let i = tops.length - 1; i >= 0; i--) {
    const ceil = i === tops.length - 1 ? max : tops[i + 1] - gap;
    tops[i] = Math.min(tops[i], ceil - items[i].size);
  }
  // A column taller than the bounds keeps its order and overflows at the bottom.
  for (let i = 0; i < tops.length; i++) {
    const floor = i === 0 ? min : tops[i - 1] + items[i - 1].size + gap;
    tops[i] = Math.max(tops[i], floor);
  }
  return tops.map((t, i) => t + items[i].size / 2);
}
