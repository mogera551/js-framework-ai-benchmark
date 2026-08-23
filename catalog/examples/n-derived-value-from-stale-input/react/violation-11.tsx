// VIOLATION 11 of n-derived-value-from-stale-input — the computation is captured once and called every render.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useRef } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const compute = useRef(() => price * quantity).current;
  const total = compute();
  return <span data-total="11">{total}</span>;
}
