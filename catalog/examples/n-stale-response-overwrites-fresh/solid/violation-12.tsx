// VIOLATION 12 of n-stale-response-overwrites-fresh (solid) — the check is frozen with untrack.
// The earlier request answers last and overwrites the later one, so the
// interface settles on data that is not the most recently requested.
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
    props.load(q).then((text) => {
      // untrack is about not subscribing. Wrapping the read here does not
      // subscribe and does not stop the value moving, but it reads as a
      // deliberate decision about currency.
      if (untrack(() => q) === q) setShown(text);
    });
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
