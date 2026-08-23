// VIOLATION 08 of n-derived-value-from-stale-input — the result is computed by an effect that runs only on the first render.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useState, useEffect } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const [total, setTotal] = useState(0);
  useEffect(() => { setTotal(price * quantity); }, []);
  return <span data-total="08">{total}</span>;
}
