// REFERENCE 12 of n-derived-value-from-stale-input — the snapshot the computation reads is rebuilt for one input only.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const snapshot = useMemo(() => ({ price, quantity }), [price, quantity]);
  const total = snapshot.price * snapshot.quantity;
  return <span data-total="12">{total}</span>;
}
