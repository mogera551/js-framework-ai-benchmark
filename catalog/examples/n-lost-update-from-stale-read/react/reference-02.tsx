// REFERENCE 02 of n-lost-update-from-stale-read — two writes computed from a value copied out first.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    setN((p) => p + 1);
    setN((p) => p + 1);
  };

  return <button data-btn="02" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
