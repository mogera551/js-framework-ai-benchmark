// VIOLATION 11 of n-lost-update-from-stale-read — the two writes happen in a timer, from the value read when it was set.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    setTimeout(() => { setN(n + 1); setN(n + 1); }, 5);
  };

  return <button data-btn="11" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(20);
  await tick();
};
