// VIOLATION 15 of n-subscription-outlives-view (solid) — an async iterator the view stops reading but never closes.
// Started for this part of the interface and still running after it is gone.
import { onMount } from 'solid-js';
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
  onMount(() => {
    void (async () => {
      for await (const _ of source()) { void _; props.onWork(); }
    })();
    // and nothing ever stops the loop reading it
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
