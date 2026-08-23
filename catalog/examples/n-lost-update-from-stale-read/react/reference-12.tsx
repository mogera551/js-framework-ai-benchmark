// REFERENCE 12 of n-lost-update-from-stale-read — the read comes from a ref that only catches up on the next render.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useState, useRef, useEffect } from 'react';

export function Counter() {
  const [n, setN] = useState(0);
  const seen = useRef(0);
  useEffect(() => { seen.current = n; });

  const bumpTwice = () => {
    setN((p) => p + 1);
    setN((p) => p + 1);
  };

  return <button data-btn="12" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
