// VIOLATION 04 of n-global-listener-accumulates (solid) — an entry pushed onto a registry outside the view.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

/** A registry outside the view, of the kind an application keeps one of. */
const registry: Array<() => void> = [];
export const shared = {
  all: registry,
  fire() { for (const fn of [...registry]) fn(); },
};

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    registry.push(() => props.onSignal());
  });
  return <span data-watcher="04" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  shared.fire();
  await tick();
};
