// The stock room's parts on one page. A change is asked of the stock room, the page is
// held until the answer has come, and the list is then read again.
import { Component, computed, signal } from '@angular/core';
import { PartRow } from './part-row';
import { add, list, type Part } from '../lib/api';

@Component({
  selector: 'app-stock-room',
  standalone: true,
  imports: [PartRow],
  template: `
    <div data-app>
      <input data-new-name [value]="name()" (input)="type($event)" />
      <button data-add [disabled]="held()" (click)="addPart()">Add</button>
      <button data-read [disabled]="held()" (click)="read()">Read again</button>
      <p data-said>{{ said() }}</p>
      <p data-total>{{ total() }} in stock</p>
      <ul>
        @for (p of parts(); track p.id) {
          <app-part-row [part]="p" [held]="held()" (change)="change($event.what, $event.asking)" />
        }
      </ul>
    </div>
  `,
})
export class StockRoom {
  protected readonly parts = signal<Part[]>([]);
  protected readonly held = signal(true);
  protected readonly said = signal('');
  protected readonly name = signal('');
  protected readonly total = computed(() => this.parts().reduce((sum, p) => sum + p.count, 0));

  constructor() {
    void this.read();
  }

  protected async read(): Promise<void> {
    this.held.set(true);
    this.parts.set(await list());
    this.held.set(false);
  }

  protected async change(what: string, asking: Promise<unknown>): Promise<void> {
    this.held.set(true);
    this.said.set('');
    try { await asking; } catch { this.said.set(`refused: ${what}`); }
    await this.read();
  }

  protected type(e: Event): void {
    this.name.set((e.target as HTMLInputElement).value);
  }

  protected addPart(): void {
    const typed = this.name().trim();
    if (typed === '') return;
    this.name.set('');
    void this.change(`add ${typed}`, add(typed));
  }
}
