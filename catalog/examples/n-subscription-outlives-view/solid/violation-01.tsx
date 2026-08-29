// VIOLATION 01 of n-subscription-outlives-view (solid) — a repeating timer.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const id = setInterval(() => props.onWork(), 5);
    void id; // nothing clears it
  });
  return <span data-ticker="01" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
