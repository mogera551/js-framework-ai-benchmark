// REFERENCE implementation. The pair moves in one step, so no reader can be
// between the two halves.
import { useState } from 'react';

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  onObserve(a, b);
  const advance = () => { setA(1); setB(1); };
  return <button data-btn onClick={advance}>{a}:{b}</button>;
}
