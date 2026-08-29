// VIOLATION 16 of n-late-response-writes-to-gone-view (solid) — the guard is read when the request is made, not when the answer lands.
// The guard exists and is the right guard. It is consulted before the removal
// can have happened, so the answer is written into state the part owned.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    const alive = !gone;   // read here, where it cannot yet be true
    props.load(props.id).then((text) => { if (alive) props.slot.text = text; });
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
