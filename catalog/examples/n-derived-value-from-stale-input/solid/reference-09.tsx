// REFERENCE 09 of n-derived-value-from-stale-input (solid) — the total comes from a closure made at setup, which kept the numbers it was made with.
// The total is worked out from the props as they are, so moving the quantity
// moves the total with it.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const compute = () => props.price * props.quantity;
  const total = createMemo(() => compute());

  return <span data-total>{total()}</span>;
}
