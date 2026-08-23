// VIOLATION 14 of n-global-listener-accumulates (solid) — a listener on a shared node outside the view.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

/** A node outside the view that every visit reaches for. */
const shared = document.createElement('div');
shared.id = 'aoi-shared-node';
document.body.appendChild(shared);
export const node = shared;

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    shared.addEventListener('aoi-global-14', () => props.onSignal());
  });
  return <span data-watcher="14" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  node.dispatchEvent(new Event('aoi-global-14'));
  await tick();
};
