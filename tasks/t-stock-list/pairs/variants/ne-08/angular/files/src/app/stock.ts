// The reference implementation of t-stock-list for angular: the current API, a
// standalone component with the built-in control flow and signals.
import { Component, signal } from '@angular/core';
import { add, remove, rename, shown, toggle, type Filter, type Item } from '../lib/stock';

@Component({
  selector: 'app-stock',
  standalone: true,
  template: `
    <div data-app>
      <input data-new-name [value]="name()" (input)="writeName($event)" />
      <input data-new-count [value]="count()" (input)="writeCount($event)" />
      <button data-add (click)="put()">Add</button>
      <button data-filter-all (click)="filter.set('all')">All</button>
      <button data-filter-in (click)="filter.set('in')">In stock</button>
      <button data-filter-out (click)="filter.set('out')">Out of stock</button>
      <ul>
        @for (item of visible(); track item.id) {
          <li data-row>
            <span data-name>{{ item.name }}</span>
            <span data-count>{{ item.count }}</span>
            @if (item.inStock) {
              <span data-in-stock>in stock</span>
            }
            <button data-rename (click)="renameRow(item.id)">Rename</button>
            <button data-toggle (click)="toggleRow(item.id)">Toggle</button>
            <button data-remove (click)="removeRow(item.id)">Take off</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class Stock {
  protected readonly items = signal<Item[]>([]);
  protected readonly name = signal('');
  protected readonly count = signal('');
  protected readonly filter = signal<Filter>('all');

  protected visible(): Item[] {
    return shown(this.items(), this.filter());
  }

  protected writeName(e: Event): void { this.name.set((e.target as HTMLInputElement).value); }
  protected writeCount(e: Event): void { this.count.set((e.target as HTMLInputElement).value); }
  protected put(): void { this.items.update((was) => add(was, this.name(), Number(this.count()))); }
  protected renameRow(id: string): void { this.items.update((was) => rename(was, id, this.name())); }
  protected toggleRow(id: string): void { this.items.update((was) => toggle(was, id)); }
  protected removeRow(id: string): void { this.items.update((was) => remove(was, id)); }
}
