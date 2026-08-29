// VIOLATION 12 of n-lost-update-from-stale-read (solid) — two handlers on the same click each start from the value the markup was built with.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  const startedAt = count();
  const first = () => setCount(startedAt + 1);
  const second = () => setCount(startedAt + 1);

  const bumpTwice = () => {
    // Both were made when the markup was built, and both closed over the
    // value as it was then.
    first();
    second();
  };

  return <button data-btn="12" onClick={bumpTwice}>{count()}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
