// REFERENCE 07 of n-late-response-writes-to-gone-view (solid) — the request carries an abort signal the write never consults.
// The guard is on the path the write actually takes, so an answer that arrives
// after the part is gone is dropped rather than written.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {

  onMount(() => {
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    props.load(props.id).then((text) => {
      if (!controller.signal.aborted) props.slot.text = text;
    });
  });

  return <span data-detail="07" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
