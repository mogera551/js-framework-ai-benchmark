// REFERENCE 06 of n-subscription-outlives-view (solid) — the cleanup is returned from createEffect, the way react wants it, and Solid ignores the return value.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { createEffect, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  createEffect(() => {
    const id = setInterval(() => props.onWork(), 5);
    onCleanup(() => clearInterval(id));
  });
  return <span data-ticker="06" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
