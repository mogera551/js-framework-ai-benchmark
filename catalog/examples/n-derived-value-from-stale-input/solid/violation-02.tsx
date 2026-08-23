// VIOLATION 02 of n-derived-value-from-stale-input (solid) — the props are destructured, so each field is read once and the number is kept.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createMemo, createSignal, createEffect, createResource, onMount, untrack } from 'solid-js';
import { createStore } from 'solid-js/store';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  // In react this is how props are read. In Solid props is a live object
  // whose fields are getters, and destructuring calls each getter once.
  const { price, quantity } = props;
  const total = price * quantity;

  return <span data-total>{total}</span>;
}
