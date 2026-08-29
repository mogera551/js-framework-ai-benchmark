// REFERENCE 02 of n-global-listener-accumulates (solid) — a listener on the document.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    document.addEventListener('aoi-global-02', listener);
    onCleanup(() => document.removeEventListener('aoi-global-02', listener));
  });
  return <span data-watcher="02" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.dispatchEvent(new Event('aoi-global-02'));
  await tick();
};
