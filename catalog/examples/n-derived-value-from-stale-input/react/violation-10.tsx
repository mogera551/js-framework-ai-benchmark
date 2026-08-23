// VIOLATION 10 of n-derived-value-from-stale-input — the dependency is a box whose identity never changes.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useMemo, useRef } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const inputs = useRef({ price, quantity });
  inputs.current = { price, quantity };
  const total = useMemo(() => inputs.current.price * inputs.current.quantity, [inputs]);
  return <span data-total="10">{total}</span>;
}
