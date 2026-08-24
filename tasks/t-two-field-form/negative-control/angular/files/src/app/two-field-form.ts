// NOT A DELIVERABLE. The negative control for t-two-field-form in angular.
import { Component, signal } from '@angular/core';

const OK_QUANTITY = /^[1-9][0-9]*$/;

@Component({
  selector: 'app-two-field-form',
  standalone: true,
  template: `
    <div data-app>
      <input data-name [value]="name()" (input)="writeName($event)" />
      <input data-quantity [value]="quantity()" (input)="quantity.set(valueOf($event))" />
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
  protected readonly name = signal('');
  protected readonly quantity = signal('');
  protected readonly canAdd = signal(false);
  protected readonly items = signal<string[]>([]);

  protected valueOf(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  protected writeName(e: Event): void {
    const value = this.valueOf(e);
    this.name.set(value);
    this.canAdd.set(value.trim() !== '' && OK_QUANTITY.test(this.quantity().trim()));
  }

  protected add(): void {
    this.items.update((was) => [...was, `${this.name().trim()} x${this.quantity().trim()}`]);
    this.name.set('');
    this.quantity.set('');
  }
}
