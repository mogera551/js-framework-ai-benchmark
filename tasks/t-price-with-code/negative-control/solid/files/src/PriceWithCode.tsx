// NOT A DELIVERABLE. The negative control for t-price-with-code in solid: the
// total is held in state and recomputed when the quantity changes and not when
// the code does. That is n-derived-value-from-stale-input exactly.
import { createMemo, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

const CODES: Record<string, number> = { SAVE: 0.1 };

function priceOf(quantity: string, code: string): number {
  const units = Number.parseInt(quantity, 10);
  if (!Number.isFinite(units) || units <= 0) return 0;
  const off = CODES[code.trim().toUpperCase()] ?? 0;
  return Math.round(units * 10 * (1 - off));
}

function inForce(code: string): string {
  const key = code.trim().toUpperCase();
  return key in CODES ? key : 'none';
}

export function PriceWithCode(): JSX.Element {
  const [quantity, setQuantity] = createSignal('');
  const [code, setCode] = createSignal('');
  const [total, setTotal] = createSignal(0);

  const applied = createMemo(() => inForce(code()));

  const writeQuantity = (v: string) => {
    setQuantity(v);
    setTotal(priceOf(v, code()));
  };

  return (
    <div data-app>
      <input data-quantity value={quantity()} onInput={(e) => writeQuantity(e.currentTarget.value)} />
      <input data-code value={code()} onInput={(e) => setCode(e.currentTarget.value)} />
      <span data-total>{total()}</span>
      <span data-applied>{applied()}</span>
    </div>
  );
}
