// VIOLATION 13 of n-partial-state-observed — the two halves live in two separate stores.
// The pair is committed in two steps, so a reader sees 1:0 — a combination
// that was never intended to exist.
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

function makeStore(initial: number) {
  let v = initial;
  const readers = new Set<() => void>();
  return {
    subscribe(r: () => void) { readers.add(r); return () => { readers.delete(r); }; },
    read: () => v,
    set(next: number) { v = next; for (const r of [...readers]) r(); },
  };
}
const storeA = makeStore(0);
const storeB = makeStore(0);

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const a = useSyncExternalStore(storeA.subscribe, storeA.read);
  const b = useSyncExternalStore(storeB.subscribe, storeB.read);
  onObserve(a, b);

  const advance = () => {
    flushSync(() => storeA.set(1));
    storeB.set(1);
  };

  return <button data-btn="13" onClick={advance}>{a}:{b}</button>;
}

/**
 * How this variant has to be stepped through: one act pass per entry, waiting
 * that many milliseconds. It matters that this is a list rather than one wait,
 * because a single act pass batches everything scheduled inside it into one
 * flush — which would close a seam the code really has and report the variant
 * as clean. A variant whose two halves both land in timers needs two passes.
 */
export const steps = [0];
