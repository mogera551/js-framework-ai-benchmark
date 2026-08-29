// REFERENCE 03 of n-subscription-outlives-view (solid) — a listener on the window.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const listener = () => props.onWork();
    window.addEventListener('aoi-ping', listener);
    onCleanup(() => window.removeEventListener('aoi-ping', listener));
  });
  return <span data-ticker="03" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  window.dispatchEvent(new Event('aoi-ping'));
  await tick();
};
