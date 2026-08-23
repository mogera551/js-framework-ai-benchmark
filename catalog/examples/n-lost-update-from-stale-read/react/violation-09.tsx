// VIOLATION 09 of n-lost-update-from-stale-read — both writes happen after an await, from the value read before it.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    (async () => {
      await Promise.resolve();
      setN(n + 1);
      setN(n + 1);
    })();
  };

  return <button data-btn="09" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
