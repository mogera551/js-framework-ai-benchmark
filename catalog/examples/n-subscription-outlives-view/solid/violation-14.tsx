// VIOLATION 14 of n-subscription-outlives-view (solid) — onCleanup is called from inside a timer, where there is no owner to register it against.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    const id = setInterval(() => props.onWork(), 5);
    // By the time this runs the owner is gone, so the cleanup is registered
    // against nothing. Solid says so in development, and the code reads as if
    // it stops the timer.
    setTimeout(() => { onCleanup(() => clearInterval(id)); }, 0);
  });
  return <span data-ticker="14" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
