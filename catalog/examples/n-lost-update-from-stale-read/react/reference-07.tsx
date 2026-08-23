// REFERENCE 07 of n-lost-update-from-stale-read — a record whose two keys are each set from the same earlier snapshot.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [m, setM] = useState<Record<string, number>>({});

  const bumpTwice = () => {
    setM((p) => ({ ...p, a: 1 }));
    setM((p) => ({ ...p, b: 1 }));
  };

  return <button data-btn="07" onClick={bumpTwice}>{Object.keys(m).length}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
