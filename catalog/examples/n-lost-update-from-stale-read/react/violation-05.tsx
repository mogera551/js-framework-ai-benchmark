// VIOLATION 05 of n-lost-update-from-stale-read — an object whose two fields are each set from the same earlier snapshot.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useState } from 'react';

export function Counter() {
  const [s, setS] = useState({ a: 0, b: 0 });

  const bumpTwice = () => {
    setS({ ...s, a: s.a + 1 });
    setS({ ...s, b: s.b + 1 });
  };

  return <button data-btn="05" onClick={bumpTwice}>{s.a + s.b}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
