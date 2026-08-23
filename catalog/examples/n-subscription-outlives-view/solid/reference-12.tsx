// REFERENCE 12 of n-subscription-outlives-view (solid) — a media query listener.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';

/** One query object, shared. happy-dom hands back a new object from every call
    to matchMedia, so registering on one and dispatching on another registers
    and dispatches nothing - which reads as a framework that cleans up. */
const mq = window.matchMedia('(min-width: 1px)');
export const query = mq;
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const listener = () => props.onWork();
    mq.addEventListener('change', listener);
    onCleanup(() => mq.removeEventListener('change', listener));
  });
  return <span data-ticker="12" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  query.dispatchEvent(new Event('change'));
  await tick();
};
