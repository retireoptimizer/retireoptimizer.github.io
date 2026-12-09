/** Progress over runs that may repeat an unknown number of times (a goal's searches, Earliest
 *  Retire's walks and solves). Each run fills a share of what is left when it starts, so the
 *  bar never reads lower; a run's own "Done" is dropped and only `done()` reports 1. */
export type OnProgress = (frac: number, message?: string) => void;

export function progressRounds(onProgress?: OnProgress) {
  let last = 0;
  const report = (frac: number, message?: string) => {
    last = Math.max(last, frac);
    onProgress?.(last, message);
  };
  return {
    report,
    /** The `onProgress` for one more run: its 0–1 maps onto `share` of what is left. */
    round(share: number): OnProgress | undefined {
      if (!onProgress) return undefined;
      const lo = last;
      return (f, message) => { if (f < 1 || message !== 'Done') report(lo + share * (1 - lo) * f, message); };
    },
    done: () => report(1, 'Done'),
  };
}
