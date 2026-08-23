// VIOLATION 05 of n-derived-value-from-stale-input — the result is kept in a box filled on the first render.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useRef } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const box = useRef(price * quantity);
  const total = box.current;
  return <span data-total="05">{total}</span>;
}
