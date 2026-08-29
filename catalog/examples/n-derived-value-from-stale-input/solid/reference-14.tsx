// REFERENCE 14 of n-derived-value-from-stale-input (solid) — the total is worked out by a helper that was handed the numbers at setup.
// The total is worked out from the props as they are, so moving the quantity
// moves the total with it.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

/** Works out the total from whatever it is handed. */
function multiply(price: number, quantity: number): number {
  return price * quantity;
}

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const total = createMemo(() => multiply(props.price, props.quantity));

  return <span data-total>{total()}</span>;
}
