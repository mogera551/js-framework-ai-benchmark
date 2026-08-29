// REFERENCE 04 of n-global-listener-accumulates (solid) — an entry pushed onto a registry outside the view.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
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
    const entry = () => props.onSignal();
    registry.push(entry);
    onCleanup(() => { const at = registry.indexOf(entry); if (at !== -1) registry.splice(at, 1); });
  });
  return <span data-watcher="04" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  shared.fire();
  await tick();
};
