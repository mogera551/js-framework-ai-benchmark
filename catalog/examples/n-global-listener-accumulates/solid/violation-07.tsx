// VIOLATION 07 of n-global-listener-accumulates (solid) — a delegated listener on the document body.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    document.body.addEventListener('click', () => props.onSignal());
  });
  return <span data-watcher="07" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.body.dispatchEvent(new Event('click'));
  await tick();
};
