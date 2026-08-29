// VIOLATION 04 of n-late-response-writes-to-gone-view (solid) — the answer is awaited twice inside an async body.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    void (async () => {
      const text = await props.load(props.id);
      await Promise.resolve();
      props.slot.text = text;
    })();
  });

  return <span data-detail="04" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
