// REFERENCE 16 of n-subscription-outlives-view (solid) — an entry left in a registry that a shared pump walks.
// Stopped with onCleanup, registered inside the owner of the component, so it
// stops when the part of the interface it was started for is gone.
import { onCleanup, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

/** Everything that wants a turn when the pump runs. */
const pump = new Set<() => void>();

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const work = () => props.onWork();
    pump.add(work);
    onCleanup(() => pump.delete(work));
  });
  return <span data-ticker="16" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  for (const work of [...pump]) work();
  await tick();
};
