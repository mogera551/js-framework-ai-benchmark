// VIOLATION 06 of n-lost-update-from-stale-read (solid) — the value is read from the rendered text on the page.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { createSignal, createMemo, createEffect, batch, untrack } from 'solid-js';
import { createStore, produce, unwrap } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  let field: HTMLSpanElement | undefined;

  const bumpTwice = () => {
    const onScreen = Number(field?.textContent ?? '0');
    setCount(onScreen + 1);
    setCount(onScreen + 1);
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
