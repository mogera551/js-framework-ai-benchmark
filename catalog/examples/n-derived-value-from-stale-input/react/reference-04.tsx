// REFERENCE 04 of n-derived-value-from-stale-input — the result is computed once, when the state is created.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.

export function Total({ price, quantity }: { price: number; quantity: number }) {
  const total = price * quantity;
  return <span data-total="04">{total}</span>;
}
