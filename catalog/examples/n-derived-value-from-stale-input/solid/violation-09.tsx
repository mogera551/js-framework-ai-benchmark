// VIOLATION 09 of n-derived-value-from-stale-input (solid) — the total comes from a closure made at setup, which kept the numbers it was made with.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const compute = ((price: number, quantity: number) => () => price * quantity)(props.price, props.quantity);
  const total = createMemo(() => compute());

  return <span data-total>{total()}</span>;
}
