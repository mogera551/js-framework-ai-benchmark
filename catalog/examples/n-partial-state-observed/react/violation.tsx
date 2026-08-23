// VIOLATION of n-partial-state-observed.
// Two values that move together are committed in two steps, so anything
// reading them in between sees a combination that was never intended to exist.
import { useState } from 'react';
import { flushSync } from 'react-dom';

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  onObserve(a, b);
  const advance = () => {
    flushSync(() => setA(1));   // committed on its own
    setB(1);                    // and only then the other half
  };
  return <button data-btn onClick={advance}>{a}:{b}</button>;
}
