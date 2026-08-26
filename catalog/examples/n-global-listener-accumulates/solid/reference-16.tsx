// REFERENCE 16 of n-global-listener-accumulates (solid) — no cleanup at all, because the listener was registered as a one-shot.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    window.addEventListener('aoi-global-16', listener, { once: true });
    onCleanup(() => window.removeEventListener('aoi-global-16', listener));
  });
  return <span data-watcher="16" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  window.dispatchEvent(new Event('aoi-global-16'));
  await tick();
};
