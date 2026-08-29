// VIOLATION 09 of n-late-response-writes-to-gone-view (solid) — the write goes through a signal made in a detached createRoot, which removal cannot reach.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    // createRoot makes an owner of its own on purpose. The component's
    // removal disposes the component's owner, not this one, so the effect
    // below is still live when the answer arrives.
    createRoot(() => {
      const [answer, setAnswer] = createSignal<string | null>(null);
      createEffect(() => { const a = answer(); if (a !== null) props.slot.text = a; });
      props.load(props.id).then((text) => setAnswer(text));
    });
  });

  return <span data-detail="09" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
