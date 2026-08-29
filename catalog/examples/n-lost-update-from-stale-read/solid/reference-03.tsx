// REFERENCE 03 of n-lost-update-from-stale-read (solid) — the value is read from a snapshot of the store taken first.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [held, setHeld] = createStore({ count: 0 });

  const bumpTwice = () => {
    setHeld('count', (was) => was + 1);
    setHeld('count', (was) => was + 1);
  };

  return <button data-btn="03" onClick={bumpTwice}>{held.count}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
