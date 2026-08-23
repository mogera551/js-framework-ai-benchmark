// VIOLATION 10 of n-partial-state-observed — a cascade of effects walks the pair one step at a time.
// The pair is committed in two steps, so a reader sees 1:0 — a combination
// that was never intended to exist.
import { useState, useEffect } from 'react';

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [step, setStep] = useState(0);
  onObserve(a, b);

  useEffect(() => { if (step === 1) setA(1); }, [step]);
  useEffect(() => { if (a === 1 && b === 0) setB(1); }, [a, b]);

  const advance = () => {
    setStep(1);
  };

  return <button data-btn="10" onClick={advance}>{a}:{b}</button>;
}

/**
 * How this variant has to be stepped through: one act pass per entry, waiting
 * that many milliseconds. It matters that this is a list rather than one wait,
 * because a single act pass batches everything scheduled inside it into one
 * flush — which would close a seam the code really has and report the variant
 * as clean. A variant whose two halves both land in timers needs two passes.
 */
export const steps = [0];
