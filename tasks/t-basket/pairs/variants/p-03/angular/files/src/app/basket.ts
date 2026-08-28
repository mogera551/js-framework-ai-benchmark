// The reference implementation of t-basket for angular.
//
// Every change to the basket goes through src/lib/basket.ts, which is where the
// task's logic is.
import { Component, computed, signal } from '@angular/core';
import { add, change, remove, total, wanted, type Item } from '../lib/basket';

@Component({
  selector: 'app-basket',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="addItem()">Add</button>
      <button data-only-wanted (click)="onlyWanted.set(!onlyWanted())">Only what is wanted</button>
      <ul>
        @for (item of shown(); track item.id) {
          <li data-row>
            <span data-name>{{ item.name }}</span>
            <span data-qty>{{ item.qty }}</span>
            <button data-more (click)="move(item.id, 1)">More</button>
            <button data-less (click)="move(item.id, -1)">Fewer</button>
            <button data-remove (click)="takeOut(item.id)">Take out</button>
          </li>
        }
      </ul>
      <span data-total>{{ sum() }}</span>
    </div>
  `,
})
export class Basket {
  protected readonly items = signal<Item[]>([]);
  protected readonly fresh = signal('');
  protected readonly onlyWanted = signal(false);

  protected readonly shown = computed(() => (this.onlyWanted() ? wanted(this.items()) : this.items()));
  protected readonly sum = computed(() => total(this.items()));

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected addItem(): void {
    if (!this.fresh().trim()) return;
    this.items.update((was) => add(was, this.fresh()));
    this.fresh.set('');
  }

  protected move(id: string, by: number): void {
    this.items.update((was) => change(was, id, by));
  }

  protected takeOut(id: string): void {
    this.items.update((was) => remove(was, id));
  }
}
