// REFERENCE 13 of n-lost-update-from-stale-read (solid) — the value is read from a box that is refreshed a turn later than it is written.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  const box = { count: 0 };
  // Refreshed a turn after the value moves, the way a box fed by a redraw is.
  // Refreshed inside the effect itself it would not be stale at all: Solid runs
  // the effect between the two writes, and the second read would be fresh.
  createEffect(() => { const n = count(); setTimeout(() => { box.count = n; }, 0); });

  const bumpTwice = () => {
    setCount((was) => was + 1);
    setCount((was) => was + 1);
  };

  return <button data-btn="13" onClick={bumpTwice}>{count()}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
