// REFERENCE 07 of n-derived-value-from-stale-input — the comparator that decides whether to re-render looks at one prop.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { memo } from 'react';

const Inner = memo(function Inner({ price, quantity }: { price: number; quantity: number }) {
  return <span data-total="07">{price * quantity}</span>;
});

export function Total({ price, quantity }: { price: number; quantity: number }) {
  return <Inner price={price} quantity={quantity} />;
}
