// VIOLATION 04 of n-lost-update-from-stale-read (solid) — the second update is computed from a value captured when the handler was made.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);

  const bumpTwice = () => {
    const captured = count();
    const bump = () => setCount(captured + 1);
    bump();
    bump();
  };

  return <button data-btn="04" onClick={bumpTwice}>{count()}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
