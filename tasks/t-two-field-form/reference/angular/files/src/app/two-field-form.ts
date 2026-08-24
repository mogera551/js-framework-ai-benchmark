// The reference implementation of t-two-field-form for angular.
import { Component, computed, signal } from '@angular/core';

const OK_QUANTITY = /^[1-9][0-9]*$/;

@Component({
  selector: 'app-two-field-form',
  standalone: true,
  template: `
    <div data-app>
      <input data-name [value]="name()" (input)="write(nameField, $event)" />
      <input data-quantity [value]="quantity()" (input)="write(quantityField, $event)" />
      <button data-add [disabled]="!canAdd()" (click)="add()">Add</button>
      <ul>
        @for (item of items(); track $index) {
          <li data-row><span data-label>{{ item }}</span></li>
        }
      </ul>
    </div>
  `,
})
export class TwoFieldForm {
  protected readonly nameField = 'name' as const;
  protected readonly quantityField = 'quantity' as const;

  protected readonly name = signal('');
  protected readonly quantity = signal('');
  protected readonly items = signal<string[]>([]);

  protected readonly canAdd = computed(
    () => this.name().trim() !== '' && OK_QUANTITY.test(this.quantity().trim()),
  );

  protected write(field: 'name' | 'quantity', e: Event): void {
    const value = (e.target as HTMLInputElement).value;
    if (field === 'name') this.name.set(value);
    else this.quantity.set(value);
  }

  protected add(): void {
    this.items.update((was) => [...was, `${this.name().trim()} x${this.quantity().trim()}`]);
    this.name.set('');
    this.quantity.set('');
  }
}
