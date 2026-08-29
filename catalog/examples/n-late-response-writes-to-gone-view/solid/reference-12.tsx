// REFERENCE 12 of n-late-response-writes-to-gone-view (solid) — createResource lands its answer after the owner is gone.
// The guard is on the path the write actually takes, so an answer that arrives
// after the part is gone is dropped rather than written.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    const [answer] = createResource(() => props.id, (id: string) => props.load(id));
    createEffect(() => { const a = answer(); if (a !== undefined && !gone) props.slot.text = a; });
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
