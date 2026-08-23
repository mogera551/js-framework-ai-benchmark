// REFERENCE 05 of n-subscription-outlives-view (solid) — a mutation observer on a node outside the view.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const watched = document.body;
    const observer = new MutationObserver(() => props.onWork());
    observer.observe(watched, { attributes: true });
    onCleanup(() => observer.disconnect());
  });
  return <span data-ticker="05" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  document.body.setAttribute('data-aoi', String(Math.random()));
  await sleep(10);
};
