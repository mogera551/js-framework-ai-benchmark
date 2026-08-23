// REFERENCE 11 of n-subscription-outlives-view (solid) — the subscription is started in its own createRoot, which is never disposed.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup, createRoot, createEffect } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    let disposeRoot = () => {};
    createRoot((dispose) => {
      disposeRoot = dispose;
      createEffect(() => {
        const id = setInterval(() => props.onWork(), 5);
        onCleanup(() => clearInterval(id));
      });
    });
    onCleanup(() => disposeRoot());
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
