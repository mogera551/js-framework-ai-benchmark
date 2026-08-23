// REFERENCE 14 of n-global-listener-accumulates (solid) — a listener on a shared node outside the view.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

/** A node outside the view that every visit reaches for. */
const shared = document.createElement('div');
shared.id = 'aoi-shared-node';
document.body.appendChild(shared);
export const node = shared;

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    shared.addEventListener('aoi-global-14', listener);
    onCleanup(() => shared.removeEventListener('aoi-global-14', listener));
  });
  return <span data-watcher="14" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  node.dispatchEvent(new Event('aoi-global-14'));
  await tick();
};
