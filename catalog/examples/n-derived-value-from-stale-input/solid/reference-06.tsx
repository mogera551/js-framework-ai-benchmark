// REFERENCE 06 of n-derived-value-from-stale-input (solid) — the total is worked out once the interface is live and left there.
// The total is worked out from the props as they are, so moving the quantity
// moves the total with it.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const [total, setTotal] = createSignal(0);
  createEffect(() => setTotal(props.price * props.quantity));

  return <span data-total>{total()}</span>;
}
