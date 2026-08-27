// REFERENCE 16 of n-lost-update-from-stale-read (solid) — the writes go through a helper that keeps only the last one asked for.
// Each update is applied against what is there when it is applied, so both land
// and the count reaches two.
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  let pending: Array<(p: number) => number> = [];

  const ask = (f: (p: number) => number) => {
    pending.push(f);
    queueMicrotask(() => {
      const fs = pending;
      if (!fs.length) return;
      pending = [];
      setCount((was) => fs.reduce((acc, g) => g(acc), was));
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
