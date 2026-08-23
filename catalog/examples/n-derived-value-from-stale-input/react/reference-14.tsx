// REFERENCE 14 of n-derived-value-from-stale-input — the memo key is a serialisation that leaves an input out.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const key = JSON.stringify({ price, quantity });
  const total = useMemo(() => price * quantity, [key]);
  return <span data-total="14">{total}</span>;
}
