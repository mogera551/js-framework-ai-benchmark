// The reference implementation of t-mark-done for angular.
//
// A row is identified by its item's own id, and that id is not touched when the
// list changes. Marking one item done re-sorts the list and moves nodes; it does
// not rebuild them, so a note somebody is part-way through writing is still
// there, with the caret where they left it.
import { Component, signal } from '@angular/core';
import { ITEMS, sorted, type Item } from './items';

@Component({
  selector: 'app-mark-done',
  standalone: true,
  template: `
    <div data-app>
      <ul>
        @for (item of items(); track item.id) {
          <li data-row>
            <span data-text>{{ item.text }}</span>
            <input data-note />
            <button data-toggle (click)="toggle(item.id)">{{ item.done ? 'Undo' : 'Done' }}</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class MarkDone {
  protected readonly items = signal<Item[]>(sorted(ITEMS));

  protected toggle(id: string): void {
    this.items.update((its) => {
      const next = its.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
      return sorted(next);
    });
  }
}
