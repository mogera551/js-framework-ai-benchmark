// REFERENCE 06 of n-lost-update-from-stale-read (solid) — the value is read from the rendered text on the page.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  let field: HTMLSpanElement | undefined;

  const bumpTwice = () => {
    setCount((was) => was + 1);
    setCount((was) => was + 1);
  };

  return <button data-btn="06" onClick={bumpTwice}><span ref={field}>{count()}</span></button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
