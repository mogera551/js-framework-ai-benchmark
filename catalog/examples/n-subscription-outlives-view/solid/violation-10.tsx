// VIOLATION 10 of n-subscription-outlives-view (solid) — a listener given an abort signal that is never aborted.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const controller = new AbortController();
    window.addEventListener('aoi-abortable', () => props.onWork(), { signal: controller.signal });
    // The controller is made and then forgotten, which reads as tidy.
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
