// The reference implementation of t-rebuild-list for angular.
//
// The listener goes on when a row's detail appears and comes off when it goes.
// Because the effect reads WHICH row is picked, picking a second row runs the
// cleanup for the first — which is the path this task exists for.
import { Component, computed, effect, signal } from '@angular/core';

type Row = { id: number; name: string };

@Component({
  selector: 'app-rebuild-list',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <button data-rebuild (click)="rebuild()">Rebuild</button>
      <ul>
        @for (row of rows(); track row.id) {
          <li data-row><button data-pick (click)="picked.set(row.id)">{{ row.name }}</button></li>
        }
      </ul>
      <span data-tally>{{ tally() }}</span>
      @if (pickedRow(); as row) {
        <div data-detail>
          <span data-name>{{ row.name }}</span>
          <button data-close (click)="picked.set(null)">Close</button>
        </div>
      }
    </div>
  `,
})
export class RebuildList {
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') this.tally.update((n) => n + 1);
    };
    window.addEventListener('keydown', onKey);
    onCleanup(() => window.removeEventListener('keydown', onKey));
  });

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    this.rows.update((rs) => [...rs, { id: this.nextId++, name: this.fresh() }]);
    this.fresh.set('');
  }

  protected rebuild(): void {
    const base = this.nextId;
    this.rows.update((rs) => rs.map((r, i) => ({ id: base + i, name: r.name })));
    this.nextId += this.rows().length;
    this.picked.set(null);
  }
}
