// VIOLATION 12 of n-lost-update-from-stale-read — the read comes from a ref that only catches up on the next render.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useState, useRef, useEffect } from 'react';

export function Counter() {
  const [n, setN] = useState(0);
  const seen = useRef(0);
  useEffect(() => { seen.current = n; });

  const bumpTwice = () => {
    const cur = seen.current;
    setN(cur + 1);
    setN(cur + 1);
  };

  return <button data-btn="12" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
