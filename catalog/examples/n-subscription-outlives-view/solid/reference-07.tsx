// REFERENCE 07 of n-subscription-outlives-view (solid) — a window message listener.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const listener = () => props.onWork();
    window.addEventListener('message', listener);
    onCleanup(() => window.removeEventListener('message', listener));
  });
  return <span data-ticker="07" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  window.dispatchEvent(new MessageEvent('message', { data: 'aoi' }));
  await tick();
};
