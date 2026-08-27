// REFERENCE 15 of n-lost-update-from-stale-read — the writes go through a helper that drops a repeat.
// Each update is expressed against whatever the value is when it is applied, so
// the helper is handed two different things and both land.
import { useRef, useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);
  const last = useRef<((p: number) => number) | null>(null);

  /** Skip a write that asks for what was last asked for. */
  const write = (f: (p: number) => number) => {
    if (last.current === f) return;
    last.current = f;
    setN(f);
  };

  const bumpTwice = () => { write((p) => p + 1); write((p) => p + 1); };

  return <button data-btn="15" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
