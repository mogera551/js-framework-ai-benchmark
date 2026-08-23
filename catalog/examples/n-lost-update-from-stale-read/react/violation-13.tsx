// VIOLATION 13 of n-lost-update-from-stale-read — the second write is queued as a microtask that reads the same value.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    const bump = () => setN(n + 1);
    bump();
    queueMicrotask(bump);
  };

  return <button data-btn="13" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
