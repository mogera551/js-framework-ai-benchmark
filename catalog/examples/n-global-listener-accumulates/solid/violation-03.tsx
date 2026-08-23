// VIOLATION 03 of n-global-listener-accumulates (solid) — a subscription to an emitter outside the view.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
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
    emitter.on(() => props.onSignal());
  });
  return <span data-watcher="03" />;
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  outside.emit();
  await tick();
};
