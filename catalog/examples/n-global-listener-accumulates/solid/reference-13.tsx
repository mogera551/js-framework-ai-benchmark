// REFERENCE 13 of n-global-listener-accumulates (solid) — the taking-off is registered where no owner is current, so it is registered against nothing.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    window.addEventListener('aoi-global-13', listener);
    onCleanup(() => window.removeEventListener('aoi-global-13', listener));
  });
  return <span data-watcher="13" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-global-13'));
  await tick();
};
