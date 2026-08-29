// VIOLATION 15 of n-lost-update-from-stale-read — the writes go through a helper that drops a repeat.
// Both updates are computed from the same earlier read, so both ask for the
// same value, so the helper takes them for one and the second is dropped.
import { useRef, useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);
  const last = useRef<number | null>(null);

  /** Skip a write that asks for what was last asked for. */
  const write = (v: number) => {
    if (last.current === v) return;
    last.current = v;
    setN(v);
  };

  const bumpTwice = () => { write(n + 1); write(n + 1); };

  return <button data-btn="15" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
