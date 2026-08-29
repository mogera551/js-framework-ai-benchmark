// VIOLATION 15 of n-derived-value-from-stale-input (solid) — the number shown is the one the update before this one worked out.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import { createSignal, createEffect, createMemo, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

export function Total(props: { price: number; quantity: number }): JSX.Element {
  const total = createMemo(() => props.price * props.quantity);

  const [shown, setShown] = createSignal(untrack(total));
  let previous = untrack(total);

  createEffect(() => {
    const t = total();
    setShown(previous);   // one behind: the bookkeeping is shown, not the result
    previous = t;
  });

  return <span data-total>{shown()}</span>;
}
