// VIOLATION 03 of n-subscription-outlives-view (solid) — a listener on the window.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    window.addEventListener('aoi-ping', () => props.onWork());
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
