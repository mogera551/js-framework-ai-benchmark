// VIOLATION 07 of n-late-response-writes-to-gone-view (solid) — the request carries an abort signal the write never consults.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {

  onMount(() => {
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    props.load(props.id).then((text) => {
      // The signal is aborted on removal and never asked about here, so the
      // write lands anyway. The abort reads as the guard.
      props.slot.text = text;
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
