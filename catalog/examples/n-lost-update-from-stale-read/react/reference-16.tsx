// REFERENCE 16 of n-lost-update-from-stale-read — the writes go through a helper that keeps only the last one asked for.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useRef, useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);
  const pending = useRef<Array<(p: number) => number>>([]);

  const ask = (f: (p: number) => number) => {
    pending.current.push(f);
    queueMicrotask(() => {
      const fs = pending.current;
      if (!fs.length) return;
      pending.current = [];
      setN((p) => fs.reduce((acc, g) => g(acc), p));
    });
  };

  const bumpTwice = () => { ask((p) => p + 1); ask((p) => p + 1); };

  return <button data-btn="16" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
