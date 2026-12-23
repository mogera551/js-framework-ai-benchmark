// The stock room's parts on one page. Every change shows at once; what the page shows
// while its answers are on their way is src/lib/ahead.ts's to say.
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { PartRow } from './part-row';
import { stockRoom } from '../lib/ahead';

@Component({
  selector: 'app-stock-room',
  standalone: true,
  imports: [PartRow],
  template: `
    <div data-app>
      <input data-new-name [value]="name()" (input)="type($event)" />
      <button data-add (click)="addPart()">Add</button>
      <button data-read (click)="room.read()">Read again</button>
      <p data-said>{{ view().said }}</p>
      <p data-waiting>{{ view().waiting }}</p>
      <p data-total>{{ total() }} in stock</p>
      <ul>
        @for (r of view().rows; track r.key) {
          <app-part-row [row]="r" [room]="room" />
        }
      </ul>
    </div>
  `,
})
export class StockRoom {
  protected readonly room = stockRoom();
  protected readonly view = signal(this.room.view());
  protected readonly name = signal('');
  protected readonly total = computed(() => this.view().rows.reduce((sum, r) => sum + r.count, 0));

  constructor() {
    inject(DestroyRef).onDestroy(this.room.hear(() => this.view.set(this.room.view())));
    this.room.read();
  }

  protected type(e: Event): void {
    this.name.set((e.target as HTMLInputElement).value);
  }

  protected addPart(): void {
    const typed = this.name().trim();
    if (typed === '') return;
    this.name.set('');
    this.room.add(typed);
  }
}
