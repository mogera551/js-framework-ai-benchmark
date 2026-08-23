// VIOLATION 13 of n-subscription-outlives-view (solid) — a store subscription whose unsubscribe is discarded.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { onMount } from 'solid-js';

/** A store outside the view, of the kind every application has one of. */
const store = {
  watchers: new Set<() => void>(),
  subscribe(fn: () => void) { this.watchers.add(fn); return () => this.watchers.delete(fn); },
  change() { for (const fn of [...this.watchers]) fn(); },
};
export const shared = store;
import type { JSX } from 'solid-js';

export function Ticker(props: { onWork: () => void }): JSX.Element {
  onMount(() => {
    store.subscribe(() => props.onWork());
  });
  return <span data-ticker="13" />;
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  shared.change();
  await tick();
};
