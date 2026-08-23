// REFERENCE 06 of n-derived-value-from-stale-input — a cache outside the component keyed on one input.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { useMemo } from 'react';

const cache = new Map<string, number>();

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = useMemo(() => {
    const key = `${price}:${quantity}`;
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    const computed = price * quantity;
    cache.set(key, computed);
    return computed;
  }, [price, quantity]);
  return <span data-total="06">{total}</span>;
}
