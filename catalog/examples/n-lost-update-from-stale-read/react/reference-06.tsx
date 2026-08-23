// REFERENCE 06 of n-lost-update-from-stale-read — a list whose two appends each start from the same earlier snapshot.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [l, setL] = useState<string[]>([]);

  const bumpTwice = () => {
    setL((p) => [...p, 'a']);
    setL((p) => [...p, 'b']);
  };

  return <button data-btn="06" onClick={bumpTwice}>{l.length}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
