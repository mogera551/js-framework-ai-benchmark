// VIOLATION 14 of n-lost-update-from-stale-read (solid) — the store is written with produce over a base captured first.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [held, setHeld] = createStore({ count: 0 });

  const bumpTwice = () => {
    const base = held.count;
    setHeld(produce((s) => { s.count = base + 1; }));
    setHeld(produce((s) => { s.count = base + 1; }));
  };

  return <button data-btn="14" onClick={bumpTwice}>{held.count}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
