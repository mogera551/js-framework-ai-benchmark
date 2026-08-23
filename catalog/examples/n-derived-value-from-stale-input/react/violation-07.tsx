// VIOLATION 07 of n-derived-value-from-stale-input — the comparator that decides whether to re-render looks at one prop.
// A change to quantity does not reach the computation, so the shown result no
// longer follows from its inputs.
import { memo } from 'react';

const Inner = memo(
  function Inner({ price, quantity }: { price: number; quantity: number }) {
    return <span data-total="07">{price * quantity}</span>;
  },
  (a, b) => a.price === b.price,   // quantity is not compared, so a change to it is "equal"
);

export function Total({ price, quantity }: { price: number; quantity: number }) {
  return <Inner price={price} quantity={quantity} />;
}
