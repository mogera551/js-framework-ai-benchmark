// REFERENCE 03 of n-global-listener-accumulates (solid) — a subscription to an emitter outside the view.
// Taken off with onCleanup, registered inside the component's owner, so a second
// visit answers once and no visit answers after it is gone.
import { onMount, onCleanup, createRoot, createEffect, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

/** Outside the view, and longer-lived than any visit to it. */
const emitter = {
  listeners: new Set<() => void>(),
  on(fn: () => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
  emit() { for (const fn of [...this.listeners]) fn(); },
};
export const outside = emitter;

export function Watcher(props: { onSignal: () => void;  }): JSX.Element {
  onMount(() => {
    const off = emitter.on(() => props.onSignal());
    onCleanup(off);
  });
  return <span data-watcher="03" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  outside.emit();
  await tick();
};
