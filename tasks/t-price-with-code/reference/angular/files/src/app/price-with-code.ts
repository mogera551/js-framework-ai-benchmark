// The reference implementation of t-price-with-code for angular.
//
// The total is worked out from both the quantity and the code, every time.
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

  protected readonly total = computed(() => priceOf(this.quantity(), this.code()));
  protected readonly applied = computed(() => inForce(this.code()));

  protected writeQuantity(e: Event): void {
    this.quantity.set((e.target as HTMLInputElement).value);
  }

  protected writeCode(e: Event): void {
    this.code.set((e.target as HTMLInputElement).value);
  }
}
