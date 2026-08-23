// VIOLATION 13 of n-stale-response-overwrites-fresh (solid) — createResource is asked for the answer and then the promise is written by hand.
// The earlier request answers last and overwrites the later one, so the
// interface settles on data that is not the most recently requested.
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
    const q = props.query;
    // The resource would have got this right on its own. The write below goes
    // round it, so what the resource knows about currency never applies.
    const [answer] = createResource(() => q, (query: string) => props.load(query));
    void answer;
    props.load(q).then((text) => setShown(text));
  });

  return <span data-result>{shown()}</span>;
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(10);
};
