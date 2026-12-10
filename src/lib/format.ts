/**
 * Number-formatting discipline. Use the right helper for the right surface:
 *
 *   - KPI tiles, big headline numbers   →  fmtM / fmtK     ($5.2M, $540K)
 *   - Chart axis ticks                  →  fmtCompact      ($5.2M)        (in charts/setup.ts)
 *   - Chart tooltips, tables            →  fmtFull         ($5,234,000)
 *   - Inputs                            →  the NumberInput component handles live comma formatting
 *
 * Returning the empty placeholder '—' for non-finite values is intentional —
 * never render `NaN` or `Infinity` to the user.
 */

export const fmtUSD = (n: number): string => {
  if (!isFinite(n)) return '—';
  const sign = n < 0 ? '-' : '';
  return sign + '$' + Math.round(Math.abs(n)).toLocaleString();
};

/** Full precision dollars with grouping commas. Use in tables and chart tooltips. */
export const fmtFull = (n: number): string => fmtUSD(n);

export const fmtK = (n: number): string => {
  if (!isFinite(n) || n === 0) return '—';
  return '$' + Math.round(n / 1000).toLocaleString() + 'K';
};

export const fmtM = (n: number): string => {
  if (!isFinite(n) || n === 0) return '—';
  if (Math.abs(n) >= 1_000_000) return '$' + (n / 1_000_000).toFixed(2) + 'M';
  return fmtK(n);
};

/** Signed compact: '+$5.2M' / '-$540K'. For deltas on KPI cards or comparison rows. */
export const fmtCompactWithSign = (n: number): string => {
  if (!isFinite(n) || n === 0) return '$0';
  const sign = n > 0 ? '+' : '-';
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return sign + '$' + (abs / 1_000_000).toFixed(2) + 'M';
  if (abs >= 1_000) return sign + '$' + Math.round(abs / 1_000).toLocaleString() + 'K';
  return sign + '$' + Math.round(abs).toLocaleString();
};

export const fmtPct = (n: number, digits = 1): string => {
  if (!isFinite(n)) return '—';
  return (n * 100).toFixed(digits) + '%';
};

/** A cost per dollar: '29¢', or '$2.58' once it passes a dollar (a premium cliff). Negative shows as 0¢. */
export const fmtPerDollar = (x: number): string => {
  if (!isFinite(x)) return '—';
  if (x >= 0.995) return '$' + x.toFixed(2);
  return Math.max(0, Math.round(x * 100)) + '¢';
};

export const toReal = (nominal: number, inflationFactor: number): number => {
  return nominal / inflationFactor;
};

/** Rescale every whole-dollar amount (fmtUSD output) in engine prose by 1/divisor. Per-dollar
 *  rates from fmtPerDollar ('$2.58', '29¢') are left alone: they carry cents or no '$'. */
export const deflateDollarsInText = (text: string, divisor: number): string => {
  if (divisor === 1 || !isFinite(divisor) || divisor <= 0) return text;
  return text.replace(/(-?)\$(\d{1,3}(?:,\d{3})*)(?![\d.,]*\d)/g, (_m, sign: string, digits: string) =>
    sign + fmtUSD(Number(digits.replace(/,/g, '')) / divisor));
};

/** Signed percentage-points delta: '+3 pts' / '-1.5 pts' / '0 pts'. */
export const fmtPtsWithSign = (d: number, digits = 0): string => {
  if (!isFinite(d)) return '—';
  const pts = d * 100;
  return `${pts > 0 ? '+' : pts < 0 ? '-' : ''}${Math.abs(pts).toFixed(digits)} pts`;
};

/** Format a number string with grouping commas while preserving trailing decimals.
 *  Used by NumberInput for live-while-typing display. Returns the input unchanged
 *  if it's not a parseable number, so the user's intermediate text isn't disturbed. */
export const formatWithCommas = (raw: string): string => {
  if (raw === '' || raw === '-' || raw === '.' || raw === '-.') return raw;
  const negative = raw.startsWith('-');
  const body = negative ? raw.slice(1) : raw;
  const [intPart, decPart] = body.split('.');
  if (intPart === '' || !/^\d+$/.test(intPart)) return raw;
  const grouped = parseInt(intPart, 10).toLocaleString();
  const out = decPart !== undefined ? `${grouped}.${decPart}` : grouped;
  return negative ? '-' + out : out;
};
