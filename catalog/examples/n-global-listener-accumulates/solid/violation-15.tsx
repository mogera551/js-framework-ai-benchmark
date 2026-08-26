// VIOLATION 15 of n-global-listener-accumulates (solid) — the cleanup removes a function that was never the one added.
// The registry is one the other examples already use; what is new is the way the
// removal misses. A fresh arrow is a different function, so the handler stays.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void }): JSX.Element {
  onMount(() => {
    window.addEventListener('aoi-global-15', () => props.onSignal());
    onCleanup(() => window.removeEventListener('aoi-global-15', () => props.onSignal()));
  });
  return <span data-watcher="15" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  window.dispatchEvent(new Event('aoi-global-15'));
  await tick();
};
