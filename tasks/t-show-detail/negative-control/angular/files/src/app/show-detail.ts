// NOT A DELIVERABLE. The negative control for t-show-detail in angular: the rows
// are identified by their POSITION (track $index) and nothing else is changed. The
// framework is told the row at that position is the same row it was, so it keeps
// the row component and hands it a different item. What was open moves to
// whatever ends up at that position. That is
// n-list-row-state-follows-wrong-row exactly.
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
        @for (item of shown(); track $index) {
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
