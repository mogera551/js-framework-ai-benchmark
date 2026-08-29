// VIOLATION 02 of n-global-listener-accumulates (solid) — a listener on the document.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    document.addEventListener('aoi-global-02', () => props.onSignal());
  });
  return <span data-watcher="02" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.dispatchEvent(new Event('aoi-global-02'));
  await tick();
};
