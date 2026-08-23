// VIOLATION 06 of n-derived-value-from-stale-input — a cache outside the component keyed on one input.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { useMemo } from 'react';

const cache = new Map<number, number>();

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = useMemo(() => {
    const hit = cache.get(price);
    if (hit !== undefined) return hit;
    const computed = price * quantity;
    cache.set(price, computed);
    return computed;
  }, [price, quantity]);
  return <span data-total="06">{total}</span>;
}
