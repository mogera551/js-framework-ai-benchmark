// REFERENCE 11 of n-late-response-writes-to-gone-view (solid) — the write goes through a callback held in a box.
// The guard is on the path the write actually takes, so an answer that arrives
// after the part is gone is dropped rather than written.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {

  onMount(() => {
    const box: { write: ((t: string) => void) | null } = { write: (t) => { props.slot.text = t; } };
    onCleanup(() => { box.write = null; });
    props.load(props.id).then((text) => { box.write?.(text); });
  });

  return <span data-detail="11" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
