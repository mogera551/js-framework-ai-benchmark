// VIOLATION of n-lost-update-from-stale-read.
// Both updates are computed from the same earlier read, so the second discards
// the first instead of building on it.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);
  const bumpTwice = () => { setN(n + 1); setN(n + 1); };
  return <button data-btn onClick={bumpTwice}>{n}</button>;
}
