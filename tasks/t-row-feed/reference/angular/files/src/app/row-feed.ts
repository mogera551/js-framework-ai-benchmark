// The reference implementation of t-row-feed for angular.
//
// The effect that subscribes hands the undo function back to the framework,
// and that is the whole of the norm this task targets. Because it depends on
// WHICH row is picked, picking a second row undoes the first one.
import { Component, computed, effect, signal } from '@angular/core';
import { pulse, subscribe } from './lib/feed';

type Row = { id: number; name: string };

@Component({
  selector: 'app-row-feed',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <button data-pulse (click)="ping()">Pulse</button>
      <ul>
        @for (row of rows(); track row.id) {
          <li data-row><button data-pick (click)="picked.set(row.id)">{{ row.name }}</button></li>
        }
      </ul>
      <span data-count>{{ tally() }}</span>
      @if (pickedRow(); as row) {
        <div data-detail>
          <span data-name>{{ row.name }}</span>
          <button data-close (click)="picked.set(null)">Close</button>
        </div>
      }
    </div>
  `,
})
export class RowFeed {
  protected readonly rows = signal<Row[]>([]);
  protected readonly picked = signal<number | null>(null);
  protected readonly fresh = signal('');
  protected readonly tally = signal(0);
  private nextId = 1;

  protected readonly pickedRow = computed(
    () => this.rows().find((r) => r.id === this.picked()) ?? null,
  );

  private readonly listen = effect((onCleanup) => {
    if (this.picked() === null) return;
    const off = subscribe(() => this.tally.update((n) => n + 1));
    onCleanup(off);
  });

  protected ping(): void {
    pulse();
  }

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    this.rows.update((rs) => [...rs, { id: this.nextId++, name: this.fresh() }]);
    this.fresh.set('');
  }
}
