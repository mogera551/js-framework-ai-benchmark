// REFERENCE 08 of n-global-listener-accumulates (solid) — a keyed registry entry under a key that is fresh each visit.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

/** A keyed registry outside the view. */
const byKey = new Map<string, () => void>();
let visits = 0;
export const shared = {
  nextKey: () => 'visit-' + (visits += 1),
  put(key: string, fn: () => void) { byKey.set(key, fn); },
  drop(key: string) { byKey.delete(key); },
  fire() { for (const fn of [...byKey.values()]) fn(); },
};

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const key = shared.nextKey();
    shared.put(key, () => props.onSignal());
    onCleanup(() => shared.drop(key));
  });
  return <span data-watcher="08" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  shared.fire();
  await tick();
};
