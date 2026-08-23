// VIOLATION 05 of n-global-listener-accumulates (solid) — an observer on a node outside the view.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const observer = new MutationObserver(() => props.onSignal());
    observer.observe(document.body, { attributes: true });
  });
  return <span data-watcher="05" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.body.setAttribute('data-aoi-05', String(Math.random()));
  await new Promise<void>((r) => setTimeout(r, 10));
};
