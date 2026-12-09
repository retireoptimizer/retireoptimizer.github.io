interface Props {
  /** The 0–1 fraction `runOptimizer` reports through `onProgress`. */
  progress: number;
  text?: string;
}

/** What every optimizer button reads while it runs: "Optimizing… 42%". */
export default function OptimizingLabel({ progress, text = 'Optimizing…' }: Props) {
  return <>{text} {Math.round(progress * 100)}%</>;
}

/** The optimizer's current step (`onProgress`'s message), shown under its button or bar, so a
 *  percentage that holds still reads as work in progress. */
export function OptimizerStep({ message, style }: { message: string | null; style?: React.CSSProperties }) {
  if (!message || message === 'Done') return null;
  return <div aria-live="polite" style={{ fontSize: 11, color: 'var(--text-muted)', ...style }}>{message}</div>;
}
