// VIOLATION 07 of n-lost-update-from-stale-read (solid) — the updates go through a helper that was handed the value.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);

  const bumpTwice = () => {
    const raiseTo = (from: number) => setCount(from + 1);
    raiseTo(count());
    raiseTo(count() - 1);
  };

  return <button data-btn="07" onClick={bumpTwice}>{count()}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
