// REFERENCE 12 of n-lost-update-from-stale-read (solid) — two handlers on the same click each start from the value the markup was built with.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  const first = () => setCount((was) => was + 1);
  const second = () => setCount((was) => was + 1);

  const bumpTwice = () => {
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
