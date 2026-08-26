// VIOLATION 16 of n-derived-value-from-stale-input (solid) — the result is worked out afresh every time and painted into the element once.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createMemo, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const total = createMemo(() => props.price * props.quantity);   // right, and stays right

  let el!: HTMLSpanElement;

  onMount(() => { el.textContent = String(total()); });            // and reaches the screen once

  return <span data-total ref={el} />;
}
