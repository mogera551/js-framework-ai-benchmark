// VIOLATION 06 of n-subscription-outlives-view (solid) — the cleanup is returned from createEffect, the way react wants it, and Solid ignores the return value.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { createEffect } from 'solid-js';
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  createEffect(() => {
    const id = setInterval(() => props.onWork(), 5);
    // Solid does not read what an effect returns. This looks exactly like the
    // react version that works and does nothing at all.
    return () => clearInterval(id);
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
