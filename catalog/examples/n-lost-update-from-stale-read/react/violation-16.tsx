// VIOLATION 16 of n-lost-update-from-stale-read — the writes go through a helper that keeps only the last one asked for.
// Both updates are expressed correctly. The layer between them and the state
// coalesces to the last, so the second discards the first.
import { useRef, useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);
  const pending = useRef<((p: number) => number) | null>(null);

  const ask = (f: (p: number) => number) => {
    pending.current = f;                   // the last one asked for wins
    queueMicrotask(() => {
      const g = pending.current;
      if (!g) return;
      pending.current = null;
      setN(g);
    });
  };

  const bumpTwice = () => { ask((p) => p + 1); ask((p) => p + 1); };

  return <button data-btn="16" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
