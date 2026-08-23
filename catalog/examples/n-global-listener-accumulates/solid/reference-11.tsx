// REFERENCE 11 of n-global-listener-accumulates (solid) — an early return steps over the onCleanup, which is a statement rather than a value the framework collects.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void; ready?: boolean }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    window.addEventListener('aoi-global-11', listener);
    onCleanup(() => window.removeEventListener('aoi-global-11', listener));
    if (!props.ready) return;
  });
  return <span data-watcher="11" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-global-11'));
  await tick();
};
