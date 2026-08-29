// REFERENCE 02 of n-stale-response-overwrites-fresh (solid) — the answer passes through a timer, and nothing is checked inside it.
// The currency of the answer is checked where the write happens, so an earlier
// request that answers last is dropped.
import { createSignal, createEffect, createResource, untrack, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Result(props: { query: string; load: (q: string) => Promise<string> }): JSX.Element {
  const [shown, setShown] = createSignal('nothing yet');
  let latest = '';
  let issued = 0;
  let controller: AbortController | undefined;
  const box: { write: ((t: string) => void) | null } = { write: null };
  void issued; void controller; void box;

  createEffect(() => {
    let current = true;
    onCleanup(() => { current = false; });
    props.load(props.query).then((text) => {
      setTimeout(() => { if (current) setShown(text); }, 5);
    });
  });

  return <span data-result>{shown()}</span>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
