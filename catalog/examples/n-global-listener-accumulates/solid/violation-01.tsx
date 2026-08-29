// VIOLATION 01 of n-global-listener-accumulates (solid) — a listener on the window.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    window.addEventListener('aoi-global-01', () => props.onSignal());
  });
  return <span data-watcher="01" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-global-01'));
  await tick();
};
