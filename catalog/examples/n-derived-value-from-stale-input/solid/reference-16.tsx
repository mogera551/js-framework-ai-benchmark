// REFERENCE 16 of n-derived-value-from-stale-input (solid) — the result is worked out afresh every time and painted into the element once.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { createEffect, createMemo } from 'solid-js';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const total = createMemo(() => props.price * props.quantity);

  let el!: HTMLSpanElement;

  createEffect(() => { el.textContent = String(total()); });

  return <span data-total ref={el} />;
}
