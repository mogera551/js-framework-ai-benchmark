// The reference implementation of t-show-detail for angular.
//
// The rows are identified by the item's own id (track item.id), so a row that is open
// stays with its item however the list is filtered or an item is marked done.
import { Component, computed, signal } from '@angular/core';
import { ITEMS, type Item, type Which } from './items';
import { Row } from './row';

@Component({
  selector: 'app-show-detail',
  standalone: true,
  imports: [Row],
  template: `
    <div data-app>
      @for (id of filters; track id) {
        <button data-filter [attr.data-filter-id]="id" (click)="which.set(id)">{{ id }}</button>
      }
      <ul>
        @for (item of shown(); track item.id) {
          <app-row [item]="item" (toggled)="toggle(item.id)" />
        }
      </ul>
    </div>
  `,
})
export class ShowDetail {
  protected readonly filters: Which[] = ['all', 'active', 'done'];
  protected readonly items = signal<Item[]>(ITEMS);
  protected readonly which = signal<Which>('all');

  protected readonly shown = computed(() =>
    this.items().filter((it) => this.which() === 'all' || (this.which() === 'done') === it.done));

  protected toggle(id: string): void {
    this.items.update((its) => its.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  }
}
