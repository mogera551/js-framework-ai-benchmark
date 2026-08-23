// REFERENCE 08 of n-derived-value-from-stale-input — the result is computed by an effect that runs only on the first render.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useState, useEffect } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const [total, setTotal] = useState(0);
  useEffect(() => { setTotal(price * quantity); }, [price, quantity]);
  return <span data-total="08">{total}</span>;
}
