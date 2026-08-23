// REFERENCE 08 of n-stale-response-overwrites-fresh (solid) — the write goes through a box nothing empties.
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
    const mine: { write: ((t: string) => void) | null } = { write: (text) => setShown(text) };
    onCleanup(() => { mine.write = null; });
    props.load(props.query).then((text) => { mine.write?.(text); });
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
