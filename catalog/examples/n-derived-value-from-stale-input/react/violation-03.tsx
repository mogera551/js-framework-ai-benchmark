// VIOLATION 03 of n-derived-value-from-stale-input — the result is written into state by an effect that omits one input.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useState, useEffect } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const [total, setTotal] = useState(price * quantity);
  useEffect(() => { setTotal(price * quantity); }, [price]);
  return <span data-total="03">{total}</span>;
}
