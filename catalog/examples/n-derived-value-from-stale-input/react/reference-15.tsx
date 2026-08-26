// REFERENCE 15 of n-derived-value-from-stale-input — the number shown is the one the render before this one worked out.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useState, useEffect, useRef } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = price * quantity;
  const previous = useRef(total);
  const [shown, setShown] = useState(total);

  useEffect(() => {
    setShown(total);
    previous.current = total;
  }, [total]);

  return <span data-total="15">{shown}</span>;
}
