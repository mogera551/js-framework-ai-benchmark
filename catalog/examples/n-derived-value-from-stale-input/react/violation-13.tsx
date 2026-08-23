// VIOLATION 13 of n-derived-value-from-stale-input — the state mirroring one input is synced on the wrong trigger.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useState, useEffect } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const [q, setQ] = useState(quantity);
  useEffect(() => { setQ(quantity); }, [price]);
  const total = price * q;
  return <span data-total="13">{total}</span>;
}
