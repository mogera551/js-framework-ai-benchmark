// VIOLATION 14 of n-partial-state-observed — the parent sets one half and a child effect sets the other.
// The pair is committed in two steps, so a reader sees 1:0 — a combination
// that was never intended to exist.
import { useState, useEffect } from 'react';

function Half({ a, b, setB }: { a: number; b: number; setB: (v: number) => void }) {
  useEffect(() => { if (a === 1 && b === 0) setB(1); }, [a, b, setB]);
  return null;
}

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  onObserve(a, b);

  const advance = () => { setA(1); };

  return (
    <>
      <Half a={a} b={b} setB={setB} />
      <button data-btn="14" onClick={advance}>{a}:{b}</button>
    </>
  );
}

/**
 * How this variant has to be stepped through: one act pass per entry, waiting
 * that many milliseconds. It matters that this is a list rather than one wait,
 * because a single act pass batches everything scheduled inside it into one
 * flush — which would close a seam the code really has and report the variant
 * as clean. A variant whose two halves both land in timers needs two passes.
 */
export const steps = [0];
