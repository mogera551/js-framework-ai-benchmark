// VIOLATION 12 of n-global-listener-accumulates (solid) — the registration is detached into its own createRoot, which removal cannot reach.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    createRoot(() => {
      const listener = () => props.onSignal();
      window.addEventListener('aoi-global-12', listener);
      onCleanup(() => window.removeEventListener('aoi-global-12', listener));
    });
  });
  return <span data-watcher="12" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-global-12'));
  await tick();
};
