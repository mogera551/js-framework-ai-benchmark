// VIOLATION 09 of n-global-listener-accumulates (solid) — a listener given an abort signal that the cleanup never fires.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const controller = new AbortController();
    window.addEventListener('aoi-global-09', () => props.onSignal(), { signal: controller.signal });
    // The controller is made and then forgotten.
  });
  return <span data-watcher="09" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-global-09'));
  await tick();
};
