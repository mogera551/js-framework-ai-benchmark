// REFERENCE 13 of n-derived-value-from-stale-input (solid) — the numbers are read into a plain object built at setup.
// The total is worked out from the props as they are, so moving the quantity
// moves the total with it.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const inputs = { get price() { return props.price; }, get quantity() { return props.quantity; } };
  const total = createMemo(() => inputs.price * inputs.quantity);

  return <span data-total>{total()}</span>;
}
