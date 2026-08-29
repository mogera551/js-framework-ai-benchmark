// REFERENCE 15 of n-subscription-outlives-view (solid) — an async iterator the view stops reading but never closes.
// Stopped with onCleanup, registered inside the owner of the component, so it
// stops when the part of the interface it was started for is gone.
import { onCleanup, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

let notify: (() => void) | null = null;

/** Yields once each time the world says so. */
async function* source(): AsyncGenerator<string> {
  for (;;) {
    await new Promise<void>((r) => { notify = r; });
    yield 'tick';
  }
}

export function Ticker(props: { onWork: () => void }): JSX.Element {
  let live = true;
  onCleanup(() => { live = false; });

  onMount(() => {
    void (async () => {
      for await (const _ of source()) {
        void _;
        if (!live) break;
        props.onWork();
      }
    })();
  });
  return <span data-ticker="15" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  notify?.();
  await tick();
  await tick();
};
