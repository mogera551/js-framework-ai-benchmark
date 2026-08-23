// REFERENCE 02 of n-derived-value-from-stale-input (solid) — the props are destructured, so each field is read once and the number is kept.
// The total is worked out from the props as they are, so moving the quantity
// moves the total with it.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const total = createMemo(() => props.price * props.quantity);

  return <span data-total>{total()}</span>;
}
