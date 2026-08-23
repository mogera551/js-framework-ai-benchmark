// REFERENCE 11 of n-lost-update-from-stale-read — the two writes happen in a timer, from the value read when it was set.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    setTimeout(() => { setN((p) => p + 1); setN((p) => p + 1); }, 5);
  };

  return <button data-btn="11" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(20);
  await tick();
};
