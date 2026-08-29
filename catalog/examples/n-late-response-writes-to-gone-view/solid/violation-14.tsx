// VIOLATION 14 of n-late-response-writes-to-gone-view (solid) — the guard is registered from inside the answer, where no owner is current.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    props.load(props.id).then((text) => {
      // onCleanup outside an owner registers against nothing. Solid says so in
      // development; the code reads as if it is guarded.
      onCleanup(() => { /* never runs */ });
      props.slot.text = text;
    });
  });

  return <span data-detail="14" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
