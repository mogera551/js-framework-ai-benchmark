// REFERENCE 13 of n-lost-update-from-stale-read — the second write is queued as a microtask that reads the same value.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    const bump = () => setN((p) => p + 1);
    bump();
    queueMicrotask(bump);
  };

  return <button data-btn="13" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
