// VIOLATION 11 of n-derived-value-from-stale-input (solid) — the total comes from a resource seeded once.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const [total] = createResource(
    () => 'once',
    () => props.price * props.quantity,
  );

  return <span data-total>{total()}</span>;
}

/** This variant answers on a later turn, so the test waits for it. */
export const settles = true;
