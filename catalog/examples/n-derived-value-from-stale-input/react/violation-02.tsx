// VIOLATION 02 of n-derived-value-from-stale-input — the computation is behind a callback that omits one input.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useCallback } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const compute = useCallback(() => price * quantity, [price]);
  const total = compute();
  return <span data-total="02">{total}</span>;
}
