// REFERENCE 03 of n-derived-value-from-stale-input — the result is written into state by an effect that omits one input.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useState, useEffect } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const [total, setTotal] = useState(price * quantity);
  useEffect(() => { setTotal(price * quantity); }, [price, quantity]);
  return <span data-total="03">{total}</span>;
}
