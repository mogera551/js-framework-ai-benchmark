// REFERENCE 06 of n-global-listener-accumulates (solid) — a media query listener.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

/** One query object, shared: happy-dom hands back a new one from every call to
    matchMedia, and registering on one while dispatching on another would read
    as a framework that cleans up. */
const mq = window.matchMedia('(min-width: 2px)');
export const query = mq;

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    mq.addEventListener('change', listener);
    onCleanup(() => mq.removeEventListener('change', listener));
  });
  return <span data-watcher="06" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  query.dispatchEvent(new Event('change'));
  await tick();
};
