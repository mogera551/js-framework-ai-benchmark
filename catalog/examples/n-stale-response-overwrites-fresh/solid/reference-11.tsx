// REFERENCE 11 of n-stale-response-overwrites-fresh (solid) — the check reads a signal from outside any tracking scope, so it never moves.
// The currency of the answer is checked where the write happens, so an earlier
// request that answers last is dropped.
import { createSignal, createEffect, createResource, untrack, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Result(props: { query: string; load: (q: string) => Promise<string> }): JSX.Element {
  const [shown, setShown] = createSignal('nothing yet');
  const [current, setCurrent] = createSignal('');
  let issued = 0;
  let controller: AbortController | undefined;
  const box: { write: ((t: string) => void) | null } = { write: null };
  void issued; void controller; void box;

  createEffect(() => {
    const q = props.query;
    setCurrent(q);
    props.load(q).then((text) => { if (current() === q) setShown(text); });
  });

  return <span data-result>{shown()}</span>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
