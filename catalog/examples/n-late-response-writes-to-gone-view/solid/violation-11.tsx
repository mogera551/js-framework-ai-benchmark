// VIOLATION 11 of n-late-response-writes-to-gone-view (solid) — the write goes through a callback held in a box.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {

  onMount(() => {
    const box: { write: ((t: string) => void) | null } = { write: (t) => { props.slot.text = t; } };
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
