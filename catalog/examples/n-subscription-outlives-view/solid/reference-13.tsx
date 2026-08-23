// REFERENCE 13 of n-subscription-outlives-view (solid) — a store subscription whose unsubscribe is discarded.
// Stopped with onCleanup, registered inside the component's owner, so it stops
// when the part of the interface it was started for is gone.
import { onMount, onCleanup } from 'solid-js';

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
    const off = store.subscribe(() => props.onWork());
    onCleanup(off);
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
