import { Component, input, signal } from '@angular/core';
import type { Row, StockRoomAhead } from '../lib/ahead';

@Component({
  selector: 'app-part-row',
  standalone: true,
  template: `
    <li data-part>
      <span data-name>{{ row().name }}</span>
      <span data-count>{{ row().count }}</span>
      <button data-more (click)="room().put(row(), 1)">One more</button>
      <button data-less [disabled]="row().count === 0" (click)="room().put(row(), -1)">One less</button>
      <input data-name-field [value]="name()" (input)="type($event)" />
      <button data-rename (click)="renamePart()">Rename</button>
      <button data-remove (click)="room().remove(row())">Remove</button>
    </li>
  `,
})
export class PartRow {
  readonly row = input.required<Row>();
  readonly room = input.required<StockRoomAhead>();
  protected readonly name = signal('');

  protected type(e: Event): void {
    this.name.set((e.target as HTMLInputElement).value);
  }

  protected renamePart(): void {
    const typed = this.name().trim();
    if (typed === '') return;
    this.name.set('');
    this.room().rename(this.row(), typed);
  }
}
