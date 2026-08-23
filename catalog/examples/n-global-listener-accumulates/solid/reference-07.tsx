// REFERENCE 07 of n-global-listener-accumulates (solid) — a delegated listener on the document body.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const listener = () => props.onSignal();
    document.body.addEventListener('click', listener);
    onCleanup(() => document.body.removeEventListener('click', listener));
  });
  return <span data-watcher="07" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.body.dispatchEvent(new Event('click'));
  await tick();
};
