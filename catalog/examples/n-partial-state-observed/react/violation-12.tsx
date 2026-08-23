// VIOLATION 12 of n-partial-state-observed — a store outside React that notifies after each half.
// The pair is committed in two steps, so a reader sees 1:0 — a combination
// that was never intended to exist.
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

type Pair = { a: number; b: number };
let state: Pair = { a: 0, b: 0 };
const readers = new Set<() => void>();
const notify = () => { for (const r of [...readers]) r(); };
const store = {
  subscribe(r: () => void) { readers.add(r); return () => { readers.delete(r); }; },
  read: () => state,
  setA(v: number) { state = { ...state, a: v }; notify(); },
  setB(v: number) { state = { ...state, b: v }; notify(); },
};

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const s = useSyncExternalStore(store.subscribe, store.read);
  onObserve(s.a, s.b);

  const advance = () => {
    flushSync(() => store.setA(1));
    store.setB(1);
  };

  return <button data-btn="12" onClick={advance}>{s.a}:{s.b}</button>;
}

/**
 * How this variant has to be stepped through: one act pass per entry, waiting
 * that many milliseconds. It matters that this is a list rather than one wait,
 * because a single act pass batches everything scheduled inside it into one
 * flush — which would close a seam the code really has and report the variant
 * as clean. A variant whose two halves both land in timers needs two passes.
 */
export const steps = [0];
