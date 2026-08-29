// VIOLATION 04 of n-stale-response-overwrites-fresh (solid) — the check compares a value with the value it was copied from.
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
    latest = q;
    const mine = latest;
    props.load(q).then((text) => { if (mine === q) setShown(text); });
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
