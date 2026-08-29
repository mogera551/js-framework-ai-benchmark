// VIOLATION 16 of n-subscription-outlives-view (solid) — an entry left in a registry that a shared pump walks.
// Started for this part of the interface and still running after it is gone.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

/** Everything that wants a turn when the pump runs. */
const pump = new Set<() => void>();

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    pump.add(() => props.onWork());
    // and nothing ever takes it out again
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
