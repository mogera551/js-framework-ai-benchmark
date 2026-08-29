// REFERENCE 09 of n-lost-update-from-stale-read (solid) — both updates are queued as microtasks, each carrying the value it read at the start.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);

  const bumpTwice = () => {
    queueMicrotask(() => setCount((n) => n + 1));
    queueMicrotask(() => setCount((n) => n + 1));
  };

  return <button data-btn="09" onClick={bumpTwice}>{count()}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
