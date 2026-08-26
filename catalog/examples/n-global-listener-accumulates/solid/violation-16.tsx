// VIOLATION 16 of n-global-listener-accumulates (solid) — no cleanup at all, because the listener was registered as a one-shot.
// A one-shot listener removes itself when it fires, which is not the same as
// being removed when the view goes. Two visits leave two of them waiting.
import { onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void }): JSX.Element {
  onMount(() => {
    window.addEventListener('aoi-global-16', () => props.onSignal(), { once: true });
  });
  return <span data-watcher="16" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  window.dispatchEvent(new Event('aoi-global-16'));
  await tick();
};
