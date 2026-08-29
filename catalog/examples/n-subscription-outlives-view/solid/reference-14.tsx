// REFERENCE 14 of n-subscription-outlives-view (solid) — onCleanup is called from inside a timer, where there is no owner to register it against.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const id = setInterval(() => props.onWork(), 5);
    onCleanup(() => clearInterval(id));
  });
  return <span data-ticker="14" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
