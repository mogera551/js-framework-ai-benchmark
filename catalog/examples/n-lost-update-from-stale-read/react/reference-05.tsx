// REFERENCE 05 of n-lost-update-from-stale-read — an object whose two fields are each set from the same earlier snapshot.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState } from 'react';

export function Counter() {
  const [s, setS] = useState({ a: 0, b: 0 });

  const bumpTwice = () => {
    setS((p) => ({ ...p, a: p.a + 1 }));
    setS((p) => ({ ...p, b: p.b + 1 }));
  };

  return <button data-btn="05" onClick={bumpTwice}>{s.a + s.b}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
