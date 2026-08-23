// REFERENCE 05 of n-global-listener-accumulates (solid) — an observer on a node outside the view.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const observer = new MutationObserver(() => props.onSignal());
    observer.observe(document.body, { attributes: true });
    onCleanup(() => observer.disconnect());
  });
  return <span data-watcher="05" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.body.setAttribute('data-aoi-05', String(Math.random()));
  await new Promise<void>((r) => setTimeout(r, 10));
};
