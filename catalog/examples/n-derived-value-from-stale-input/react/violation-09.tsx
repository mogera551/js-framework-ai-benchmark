// VIOLATION 09 of n-derived-value-from-stale-input — the dependency is a coarse projection of the input.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = useMemo(() => price * quantity, [price, String(quantity).length]);
  return <span data-total="09">{total}</span>;
}
