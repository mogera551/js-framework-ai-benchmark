// REFERENCE 14 of n-lost-update-from-stale-read — a helper is handed the value instead of being handed to the setter.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);

  const bumpTwice = () => {
    const next = (cur: number) => cur + 1;
    setN(next);
    setN(next);
  };

  return <button data-btn="14" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
