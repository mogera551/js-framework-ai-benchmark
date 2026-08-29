// NOT A DELIVERABLE. The negative control for t-price-with-code in angular: the
// total is held in state and recomputed when the quantity changes and not when
// the code does. That is n-derived-value-from-stale-input exactly.
import { Component, computed, signal } from '@angular/core';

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

@Component({
  selector: 'app-price-with-code',
  standalone: true,
  template: `
    <div data-app>
      <input data-quantity [value]="quantity()" (input)="writeQuantity($event)" />
      <input data-code [value]="code()" (input)="writeCode($event)" />
      <span data-total>{{ total() }}</span>
      <span data-applied>{{ applied() }}</span>
    </div>
  `,
})
export class PriceWithCode {
  protected readonly quantity = signal('');
  protected readonly code = signal('');
  protected readonly total = signal(0);

  protected readonly applied = computed(() => inForce(this.code()));

  protected writeQuantity(e: Event): void {
    const v = (e.target as HTMLInputElement).value;
    this.quantity.set(v);
    this.total.set(priceOf(v, this.code()));
  }

  protected writeCode(e: Event): void {
    this.code.set((e.target as HTMLInputElement).value);
  }
}
