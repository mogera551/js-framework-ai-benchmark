// VIOLATION 15 of n-late-response-writes-to-gone-view (solid) — the write is put on a queue that something else drains.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

const queue: Array<() => void> = [];
const drain = () => { while (queue.length) queue.shift()!(); };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  onMount(() => {
    props.load(props.id).then((text) => { queue.push(() => { props.slot.text = text; }); });
  });

  return <span data-detail="15" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
  drain();
};
