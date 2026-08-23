// VIOLATION 11 of n-partial-state-observed — a reducer whose second dispatch is deferred to a timer.
// The pair is committed in two steps, so a reader sees 1:0 — a combination
// that was never intended to exist.
import { useReducer } from 'react';

type Half = 'a' | 'b';
type Pair = { a: number; b: number };
const step = (s: Pair, h: Half): Pair => ({ ...s, [h]: 1 });

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [s, dispatch] = useReducer(step, { a: 0, b: 0 });
  onObserve(s.a, s.b);

  const advance = () => {
    dispatch('a');
    setTimeout(() => dispatch('b'), 10);
  };

  return <button data-btn="11" onClick={advance}>{s.a}:{s.b}</button>;
}

/**
 * How this variant has to be stepped through: one act pass per entry, waiting
 * that many milliseconds. It matters that this is a list rather than one wait,
 * because a single act pass batches everything scheduled inside it into one
 * flush — which would close a seam the code really has and report the variant
 * as clean. A variant whose two halves both land in timers needs two passes.
 */
export const steps = [30];
