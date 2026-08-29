// VIOLATION 11 of n-global-listener-accumulates (solid) — an early return steps over the onCleanup, which is a statement rather than a value the framework collects.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void; ready?: boolean }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    window.addEventListener('aoi-global-11', listener);
    // The guard below is about whether to do the rest of the work. It also
    // steps over the line that takes the listener off again, because in Solid
    // that line is a statement rather than something returned at the end -
    // there is nothing at the bottom of the function for a reader to miss.
    if (!props.ready) return;
    onCleanup(() => window.removeEventListener('aoi-global-11', listener));
  });
  return <span data-watcher="11" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-global-11'));
  await tick();
};
