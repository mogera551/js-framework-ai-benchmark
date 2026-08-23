// VIOLATION 14 of n-derived-value-from-stale-input — the memo key is a serialisation that leaves an input out.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const key = JSON.stringify({ price });
  const total = useMemo(() => price * quantity, [key]);
  return <span data-total="14">{total}</span>;
}
