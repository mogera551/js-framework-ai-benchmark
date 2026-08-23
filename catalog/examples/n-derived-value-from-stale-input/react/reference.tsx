// REFERENCE implementation. The computation is told about everything it reads.
import { useMemo } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = useMemo(() => price * quantity, [price, quantity]);
  return <span data-total>{total}</span>;
}
