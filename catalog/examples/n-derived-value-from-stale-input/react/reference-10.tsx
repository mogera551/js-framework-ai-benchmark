// REFERENCE 10 of n-derived-value-from-stale-input — the dependency is a box whose identity never changes.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = useMemo(() => price * quantity, [price, quantity]);
  return <span data-total="10">{total}</span>;
}
