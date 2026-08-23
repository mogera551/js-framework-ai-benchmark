// VIOLATION 13 of n-late-response-writes-to-gone-view (solid) — the write is debounced past the removal.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    let timer: ReturnType<typeof setTimeout>;
    props.load(props.id).then((text) => {
      clearTimeout(timer);
      timer = setTimeout(() => { props.slot.text = text; }, 5);
    });
  });

  return <span data-detail="13" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(20);
};
