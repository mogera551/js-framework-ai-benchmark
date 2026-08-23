// REFERENCE 05 of n-derived-value-from-stale-input — the result is kept in a box filled on the first render.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = price * quantity;
  return <span data-total="05">{total}</span>;
}
