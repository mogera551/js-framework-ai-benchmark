// VIOLATION 15 of n-lost-update-from-stale-read (solid) — the writes go through a helper that drops a repeat.
// Both updates are computed from the same earlier read, so both ask for the
// same value, so the helper takes them for one and the second is dropped.
import { createSignal, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

export function Counter(): JSX.Element {
  const [count, setCount] = createSignal(0);
  let last: number | null = null;

  /** Skip a write that asks for what was last asked for. */
  const write = (v: number) => {
    if (last === v) return;
    last = v;
    setCount(v);
  };

  const bumpTwice = () => { const at = untrack(count); write(at + 1); write(at + 1); };

  return <button data-btn="15" onClick={bumpTwice}>{count()}</button>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
