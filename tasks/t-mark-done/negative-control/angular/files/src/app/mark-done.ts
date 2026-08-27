// NOT A DELIVERABLE. The negative control for t-mark-done in angular: the list is
// re-numbered every time it changes, so every row is given a NEW ID and every
// row is thrown away and made again. Nothing else is changed. The note somebody
// was writing goes with the row, and so does their place in it. That is
// n-list-row-interaction-lost exactly.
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
      return sorted(next).map((it, i) => ({ ...it, id: `row-${i}` }));
    });
  }
}
