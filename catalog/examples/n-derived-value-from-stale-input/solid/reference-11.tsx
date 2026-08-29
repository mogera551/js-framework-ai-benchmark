// REFERENCE 11 of n-derived-value-from-stale-input (solid) — the total comes from a resource seeded once.
// The total is worked out from the props as they are, so moving the quantity
// moves the total with it.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const [total] = createResource(
    () => ({ price: props.price, quantity: props.quantity }),
    (at: { price: number; quantity: number }) => at.price * at.quantity,
  );

  return <span data-total>{total()}</span>;
}

/** This variant answers on a later turn, so the test waits for it. */
export const settles = true;
