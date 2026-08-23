// REFERENCE 10 of n-lost-update-from-stale-read — the two writes sit in two separate promise continuations.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    Promise.resolve().then(() => setN((p) => p + 1));
    Promise.resolve().then(() => setN((p) => p + 1));
  };

  return <button data-btn="10" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
