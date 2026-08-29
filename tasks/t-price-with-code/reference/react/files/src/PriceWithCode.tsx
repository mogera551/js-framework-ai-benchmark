// The reference implementation of t-price-with-code for react.
//
// The total is worked out from both the quantity and the code, every time. That
// is the whole of the norm this task targets: hold it in state instead and
// recompute it on one of the two paths, and the total is right whenever the
// quantity is the last thing entered and stale whenever the code is.
import { useState } from 'react';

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

export function PriceWithCode() {
  const [quantity, setQuantity] = useState('');
  const [code, setCode] = useState('');

  return (
    <div data-app>
      <input data-quantity value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      <input data-code value={code} onChange={(e) => setCode(e.target.value)} />
      <span data-total>{priceOf(quantity, code)}</span>
      <span data-applied>{inForce(code)}</span>
    </div>
  );
}
