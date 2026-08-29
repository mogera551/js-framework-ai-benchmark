// REFERENCE 09 of n-global-listener-accumulates (solid) — a listener given an abort signal that the cleanup never fires.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const controller = new AbortController();
    window.addEventListener('aoi-global-09', () => props.onSignal(), { signal: controller.signal });
    onCleanup(() => controller.abort());
  });
  return <span data-watcher="09" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-global-09'));
  await tick();
};
