// The reference implementation of t-price-with-code for solid.
//
// The total is worked out from both the quantity and the code, every time.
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

  const total = createMemo(() => priceOf(quantity(), code()));
  const applied = createMemo(() => inForce(code()));

  return (
    <div data-app>
      <input data-quantity value={quantity()} onInput={(e) => setQuantity(e.currentTarget.value)} />
      <input data-code value={code()} onInput={(e) => setCode(e.currentTarget.value)} />
      <span data-total>{total()}</span>
      <span data-applied>{applied()}</span>
    </div>
  );
}
