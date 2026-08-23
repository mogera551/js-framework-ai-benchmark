// REFERENCE 08 of n-late-response-writes-to-gone-view (solid) — the answer is delivered over a message channel.
// The guard is on the path the write actually takes, so an answer that arrives
// after the part is gone is dropped rather than written.
import { onMount, onCleanup, createRoot, createSignal, createEffect, createResource } from 'solid-js';
import type { JSX } from 'solid-js';

export type Slot = { text: string };

export function Detail(props: { id: string; load: (id: string) => Promise<string>; slot: Slot }): JSX.Element {
  let gone = false;
  onCleanup(() => { gone = true; });

  onMount(() => {
    const channel = new MessageChannel();
    channel.port1.onmessage = (e) => { if (!gone) props.slot.text = String(e.data); };
    channel.port1.start();
    props.load(props.id).then((text) => { channel.port2.postMessage(text); });
  });

  return <span data-detail="08" />;
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(10);
};
