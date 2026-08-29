// VIOLATION 04 of n-subscription-outlives-view (solid) — a listener on the document.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    document.addEventListener('aoi-doc', () => props.onWork());
  });
  return <span data-ticker="04" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  document.dispatchEvent(new Event('aoi-doc'));
  await tick();
};
