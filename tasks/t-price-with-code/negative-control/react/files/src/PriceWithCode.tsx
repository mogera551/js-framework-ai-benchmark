// NOT A DELIVERABLE. The negative control for t-price-with-code in react: the
// total is held in state and recomputed when the quantity changes and not when
// the code does. That is n-derived-value-from-stale-input exactly — a derived
// value told about one of its inputs and not the other.
//
// Note what is NOT wrong: which code is in force is worked out from the code
// every time, so the page says SAVE is applied while the total says it is not.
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
  const [total, setTotal] = useState(0);

  const writeQuantity = (v: string) => {
    setQuantity(v);
    setTotal(priceOf(v, code));
  };

  const writeCode = (v: string) => {
    setCode(v);
  };

  return (
    <div data-app>
      <input data-quantity value={quantity} onChange={(e) => writeQuantity(e.target.value)} />
      <input data-code value={code} onChange={(e) => writeCode(e.target.value)} />
      <span data-total>{total}</span>
      <span data-applied>{inForce(code)}</span>
    </div>
  );
}
