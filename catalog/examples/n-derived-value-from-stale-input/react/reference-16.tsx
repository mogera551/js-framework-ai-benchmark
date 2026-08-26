// REFERENCE 16 of n-derived-value-from-stale-input — the result is worked out afresh every render and painted into the element once.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useEffect, useRef } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = price * quantity;
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (el.current) el.current.textContent = String(total);
  }, [total]);

  return <span data-total="16" ref={el} />;
}
