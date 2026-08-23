// VIOLATION 14 of n-lost-update-from-stale-read — a helper is handed the value instead of being handed to the setter.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    const next = (cur: number) => cur + 1;
    setN(next(n));
    setN(next(n));
  };

  return <button data-btn="14" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
