// REFERENCE 15 of n-global-listener-accumulates (solid) — the cleanup removes a function that was never the one added.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    window.addEventListener('aoi-global-15', listener);
    onCleanup(() => window.removeEventListener('aoi-global-15', listener));
  });
  return <span data-watcher="15" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  window.dispatchEvent(new Event('aoi-global-15'));
  await tick();
};
