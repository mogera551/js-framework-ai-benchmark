// VIOLATION 07 of n-partial-state-observed — the first half is flushed and the second waits for a microtask.
// The pair is committed in two steps, so a reader sees 1:0 — a combination
// that was never intended to exist.
import { useState } from 'react';
import { flushSync } from 'react-dom';

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  onObserve(a, b);

  const advance = () => {
    flushSync(() => setA(1));
    Promise.resolve().then(() => setB(1));
  };

  return <button data-btn="07" onClick={advance}>{a}:{b}</button>;
}

/**
 * How this variant has to be stepped through: one act pass per entry, waiting
 * that many milliseconds. It matters that this is a list rather than one wait,
 * because a single act pass batches everything scheduled inside it into one
 * flush — which would close a seam the code really has and report the variant
 * as clean. A variant whose two halves both land in timers needs two passes.
 */
export const steps = [0];
