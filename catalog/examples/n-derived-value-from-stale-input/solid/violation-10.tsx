// VIOLATION 10 of n-derived-value-from-stale-input (solid) — the numbers are taken out of the props object with a spread first.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const asPlain = { ...props };
  const total = createMemo(() => asPlain.price * asPlain.quantity);

  return <span data-total>{total()}</span>;
}
