// VIOLATION of n-derived-value-from-stale-input.
// The computed value reads two inputs but is only told about one, so a change
// to the other leaves the shown result no longer following from its inputs.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = useMemo(() => price * quantity, [price]);
  return <span data-total>{total}</span>;
}
