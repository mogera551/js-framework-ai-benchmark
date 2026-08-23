// VIOLATION 12 of n-derived-value-from-stale-input — the snapshot the computation reads is rebuilt for one input only.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const snapshot = useMemo(() => ({ price, quantity }), [price]);
  const total = snapshot.price * snapshot.quantity;
  return <span data-total="12">{total}</span>;
}
