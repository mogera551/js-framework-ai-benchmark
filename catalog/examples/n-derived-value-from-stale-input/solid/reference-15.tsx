// REFERENCE 15 of n-derived-value-from-stale-input (solid) — the number shown is the one the update before this one worked out.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { createSignal, createEffect, createMemo, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const total = createMemo(() => props.price * props.quantity);

  const [shown, setShown] = createSignal(untrack(total));
  let previous = untrack(total);

  createEffect(() => {
    const t = total();
    setShown(t);
    previous = t;
  });

  return <span data-total>{shown()}</span>;
}
