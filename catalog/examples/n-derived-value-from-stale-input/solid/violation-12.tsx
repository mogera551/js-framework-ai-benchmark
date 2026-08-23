// VIOLATION 12 of n-derived-value-from-stale-input (solid) — the memo is created inside untrack, which is where its inputs are read.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const total = untrack(() => {
    const at = props.price * props.quantity;
    return createMemo(() => at);
  });

  return <span data-total>{total()}</span>;
}
