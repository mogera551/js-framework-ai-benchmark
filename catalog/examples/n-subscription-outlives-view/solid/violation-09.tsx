// VIOLATION 09 of n-subscription-outlives-view (solid) — a subscription to an emitter outside the view.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';

/** Lives longer than any view that subscribes to it. */
const emitter = {
  listeners: new Set<() => void>(),
  on(fn: () => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
  emit() { for (const fn of [...this.listeners]) fn(); },
};
export const outside = emitter;
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    emitter.on(() => props.onWork());
  });
  return <span data-ticker="09" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  outside.emit();
  await tick();
};
