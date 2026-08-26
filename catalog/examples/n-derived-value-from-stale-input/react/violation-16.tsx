// VIOLATION 16 of n-derived-value-from-stale-input — the result is worked out afresh every render and painted into the element once.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useEffect, useRef } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = price * quantity;   // this part is right and stays right
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (el.current) el.current.textContent = String(total);
  }, []);                           // and it reaches the screen exactly once

  return <span data-total="16" ref={el} />;
}
