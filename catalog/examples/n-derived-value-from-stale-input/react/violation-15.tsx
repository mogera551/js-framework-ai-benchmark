// VIOLATION 15 of n-derived-value-from-stale-input — the number shown is the one the render before this one worked out.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useState, useEffect, useRef } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = price * quantity;
  const previous = useRef(total);
  const [shown, setShown] = useState(total);

  useEffect(() => {
    setShown(previous.current);   // one behind: the bookkeeping is shown, not the result
    previous.current = total;
  }, [total]);

  return <span data-total="15">{shown}</span>;
}
