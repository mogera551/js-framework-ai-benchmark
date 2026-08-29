// REFERENCE 15 of n-lost-update-from-stale-read (solid) — the writes go through a helper that drops a repeat.
// Each update is expressed against whatever the value is when it is applied, so
// the helper is handed two different things and both land.
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  let last: ((p: number) => number) | null = null;

  /** Skip a write that asks for what was last asked for. */
  const write = (f: (p: number) => number) => {
    if (last === f) return;
    last = f;
    setCount((was) => f(was));
  };

  const bumpTwice = () => { write((p) => p + 1); write((p) => p + 1); };

  return <button data-btn="15" onClick={bumpTwice}>{count()}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
