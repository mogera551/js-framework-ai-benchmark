// REFERENCE 11 of n-derived-value-from-stale-input — the computation is captured once and called every render.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = price * quantity;
  return <span data-total="11">{total}</span>;
}
