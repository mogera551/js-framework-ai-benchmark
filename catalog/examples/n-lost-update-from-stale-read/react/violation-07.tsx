// VIOLATION 07 of n-lost-update-from-stale-read — a record whose two keys are each set from the same earlier snapshot.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useState } from 'react';

export function Counter() {
  const [m, setM] = useState<Record<string, number>>({});

  const bumpTwice = () => {
    setM({ ...m, a: 1 });
    setM({ ...m, b: 1 });
  };

  return <button data-btn="07" onClick={bumpTwice}>{Object.keys(m).length}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
