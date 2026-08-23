// VIOLATION 11 of n-subscription-outlives-view (solid) — the subscription is started in its own createRoot, which is never disposed.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount, createRoot, createEffect } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    // createRoot detaches this from the component's owner on purpose, so
    // removing the component cannot reach it. The disposer is dropped.
    createRoot(() => {
      createEffect(() => { const id = setInterval(() => props.onWork(), 5); void id; });
    });
  });
  return <span data-ticker="11" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
