// REFERENCE 02 of n-derived-value-from-stale-input — the computation is behind a callback that omits one input.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useCallback } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const compute = useCallback(() => price * quantity, [price, quantity]);
  const total = compute();
  return <span data-total="02">{total}</span>;
}
