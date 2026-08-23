// VIOLATION 04 of n-derived-value-from-stale-input — the result is computed once, when the state is created.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useState } from 'react';

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const [total] = useState(() => price * quantity);
  return <span data-total="04">{total}</span>;
}
