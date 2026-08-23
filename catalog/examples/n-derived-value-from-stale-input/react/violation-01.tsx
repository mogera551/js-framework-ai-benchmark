// VIOLATION 01 of n-derived-value-from-stale-input — the dependency list omits one input.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = useMemo(() => price * quantity, [price]);
  return <span data-total="01">{total}</span>;
}
