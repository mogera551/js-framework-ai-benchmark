// REFERENCE 10 of n-subscription-outlives-view (solid) — a listener given an abort signal that is never aborted.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const controller = new AbortController();
    window.addEventListener('aoi-abortable', () => props.onWork(), { signal: controller.signal });
    onCleanup(() => controller.abort());
  });
  return <span data-ticker="10" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  window.dispatchEvent(new Event('aoi-abortable'));
  await tick();
};
