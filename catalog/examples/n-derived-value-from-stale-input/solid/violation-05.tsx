// VIOLATION 05 of n-derived-value-from-stale-input (solid) — the memo reads its inputs through untrack, so nothing tells it to run again.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const total = createMemo(() => untrack(() => props.price * props.quantity));

  return <span data-total>{total()}</span>;
}
