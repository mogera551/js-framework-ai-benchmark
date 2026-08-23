// VIOLATION 07 of n-subscription-outlives-view (solid) — a window message listener.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    window.addEventListener('message', () => props.onWork());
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
