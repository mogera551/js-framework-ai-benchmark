// VIOLATION 02 of n-lost-update-from-stale-read (solid) — the base is taken from unwrap(), which hands back the plain object behind the store.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [held, setHeld] = createStore({ count: 0 });

  const bumpTwice = () => {
    // unwrap gives the object the store is a view of. Reading a number out
    // of it is reading a number, and the number does not move afterwards - so
    // "get the real value first" is how the update is lost.
    const base = unwrap(held).count;
    setHeld('count', base + 1);
    setHeld('count', base + 1);
  };

  return <button data-btn="02" onClick={bumpTwice}>{held.count}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
