// REFERENCE 09 of n-late-response-writes-to-gone-view (solid) — the write goes through a signal made in a detached createRoot, which removal cannot reach.
// The guard is on the path the write actually takes, so an answer that arrives
// after the part is gone is dropped rather than written.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    let disposeRoot = () => {};
    createRoot((dispose) => {
      disposeRoot = dispose;
      const [answer, setAnswer] = createSignal<string | null>(null);
      createEffect(() => { const a = answer(); if (a !== null && !gone) props.slot.text = a; });
      props.load(props.id).then((text) => setAnswer(text));
    });
    onCleanup(() => disposeRoot());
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
