interface Props {
  /** The 0–1 fraction `runOptimizer` reports through `onProgress`. */
  progress: number;
  text?: string;
}

/** What every optimizer button reads while it runs: "Optimizing… 42%". */
export default function OptimizingLabel({ progress, text = 'Optimizing…' }: Props) {
  return <>{text} {Math.round(progress * 100)}%</>;
}
