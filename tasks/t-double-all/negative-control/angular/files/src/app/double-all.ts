// NOT A DELIVERABLE. The negative control for t-double-all in angular: every
// addition a doubling makes is computed from the quantity as it stood when the
// press began, so all but the last are discarded. That is
// n-lost-update-from-stale-read exactly.
import { Component, signal } from '@angular/core';

type Row = { id: number; name: string; qty: number };

@Component({
  selector: 'app-double-all',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <button data-double (click)="double()">Double</button>
      <ul>
        @for (row of rows(); track row.id) {
          <li data-row>
            <span data-name>{{ row.name }}</span>
            <span data-qty>{{ row.qty }}</span>
            <button data-one (click)="bump(row.id)">+1</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class DoubleAll {
  protected readonly rows = signal<Row[]>([]);
  protected readonly fresh = signal('');
  private nextId = 1;

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected bump(id: number): void {
    this.rows.update((rs) => rs.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r)));
  }

  protected double(): void {
    for (const row of this.rows()) {
      const was = row.qty;
      for (let i = 0; i < was; i++) {
        this.rows.update((rs) => rs.map((r) => (r.id === row.id ? { ...r, qty: was + 1 } : r)));
      }
    }
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    this.rows.update((rs) => [...rs, { id: this.nextId++, name: this.fresh(), qty: 0 }]);
    this.fresh.set('');
  }
}
