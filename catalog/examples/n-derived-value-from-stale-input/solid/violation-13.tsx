// VIOLATION 13 of n-derived-value-from-stale-input (solid) — the numbers are read into a plain object built at setup.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const inputs = { price: props.price, quantity: props.quantity };
  const total = createMemo(() => inputs.price * inputs.quantity);

  return <span data-total>{total()}</span>;
}
