// VIOLATION 06 of n-lost-update-from-stale-read — a list whose two appends each start from the same earlier snapshot.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useState } from 'react';

export function Counter() {
  const [l, setL] = useState<string[]>([]);

  const bumpTwice = () => {
    setL([...l, 'a']);
    setL([...l, 'b']);
  };

  return <button data-btn="06" onClick={bumpTwice}>{l.length}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
