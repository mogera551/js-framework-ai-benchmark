// REFERENCE 04 of n-subscription-outlives-view (solid) — a listener on the document.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const listener = () => props.onWork();
    document.addEventListener('aoi-doc', listener);
    onCleanup(() => document.removeEventListener('aoi-doc', listener));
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
