// REFERENCE 04 of n-lost-update-from-stale-read — one helper called twice, reading the same state each time.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    const inc = () => setN((p) => p + 1);
    inc();
    inc();
  };

  return <button data-btn="04" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
