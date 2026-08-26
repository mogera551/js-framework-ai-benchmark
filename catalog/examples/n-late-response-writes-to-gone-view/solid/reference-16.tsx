// REFERENCE 16 of n-late-response-writes-to-gone-view (solid) — the guard is read when the request is made, not when the answer lands.
// The answer still arrives after the part is gone. The write is guarded on the
// path it actually takes, so nothing lands in the slot.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    props.load(props.id).then((text) => { if (!gone) props.slot.text = text; });
  });

  return <span data-detail="16" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
