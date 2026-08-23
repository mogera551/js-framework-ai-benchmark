// REFERENCE 13 of n-derived-value-from-stale-input — the state mirroring one input is synced on the wrong trigger.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useState, useEffect } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const [q, setQ] = useState(quantity);
  useEffect(() => { setQ(quantity); }, [quantity]);
  const total = price * q;
  return <span data-total="13">{total}</span>;
}
