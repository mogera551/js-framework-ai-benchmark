// REFERENCE implementation. Each update is computed from the value it follows.
import { useState } from 'react';

export function Counter() {
  const [n, setN] = useState(0);
  const bumpTwice = () => { setN((v) => v + 1); setN((v) => v + 1); };
  return <button data-btn onClick={bumpTwice}>{n}</button>;
}
