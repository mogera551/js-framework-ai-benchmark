// VIOLATION 16 of n-lost-update-from-stale-read (solid) — the writes go through a helper that keeps only the last one asked for.
// Both updates are expressed correctly. The layer between them and the state
// coalesces to the last, so the second discards the first.
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  let pending: ((p: number) => number) | null = null;

  const ask = (f: (p: number) => number) => {
    pending = f;                             // the last one asked for wins
    queueMicrotask(() => {
      const g = pending;
      if (!g) return;
      pending = null;
      setCount((was) => g(was));
    });
  };

  const bumpTwice = () => { ask((p) => p + 1); ask((p) => p + 1); };

  return <button data-btn="16" onClick={bumpTwice}>{count()}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
