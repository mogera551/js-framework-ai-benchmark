// VIOLATION 10 of n-global-listener-accumulates (solid) — the cleanup removes from a different target than it registered on.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    document.addEventListener('aoi-global-10', listener);
    // Registered on the document, taken off the window. Both lines are there.
    onCleanup(() => window.removeEventListener('aoi-global-10', listener));
  });
  return <span data-watcher="10" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.dispatchEvent(new Event('aoi-global-10'));
  await tick();
};
