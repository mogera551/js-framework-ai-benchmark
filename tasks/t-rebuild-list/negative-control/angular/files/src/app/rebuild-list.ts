// NOT A DELIVERABLE. The negative control for t-rebuild-list in angular: the
// listener is registered when a row is picked and taken off only when Close is
// pressed. Picking a second row closes the first one's detail without anyone
// pressing Close, so the first detail's handler stays. That is
// n-global-listener-accumulates exactly.
import { Component, computed, signal } from '@angular/core';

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
          <li data-row><button data-pick (click)="pick(row.id)">{{ row.name }}</button></li>
        }
      </ul>
      <span data-tally>{{ tally() }}</span>
      @if (pickedRow(); as row) {
        <div data-detail>
          <span data-name>{{ row.name }}</span>
          <button data-close (click)="close()">Close</button>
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
  private live: ((e: KeyboardEvent) => void) | null = null;

  protected readonly pickedRow = computed(
    () => this.rows().find((r) => r.id === this.picked()) ?? null,
  );

  protected pick(id: number): void {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') this.tally.update((n) => n + 1);
    };
    window.addEventListener('keydown', onKey);
    this.live = onKey;
    this.picked.set(id);
  }

  protected close(): void {
    if (this.live) window.removeEventListener('keydown', this.live);
    this.live = null;
    this.picked.set(null);
  }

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
    this.picked.set(null);   // and the listener the pick registered stays where it is
  }
}
