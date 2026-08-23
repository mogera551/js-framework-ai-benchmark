// VIOLATION 12 of n-late-response-writes-to-gone-view (solid) — createResource lands its answer after the owner is gone.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    // A resource made outside the component's owner outlives it, and its
    // effect writes when the answer comes. This is the shape of a resource
    // hoisted "so it can be shared", which is advice people follow.
    createRoot(() => {
      const [answer] = createResource(() => props.id, (id: string) => props.load(id));
      createEffect(() => { const a = answer(); if (a !== undefined) props.slot.text = a; });
    });
  });

  return <span data-detail="12" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(10);
};
