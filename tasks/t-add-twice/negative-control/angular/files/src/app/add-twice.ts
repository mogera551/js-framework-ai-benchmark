// NOT A DELIVERABLE. The negative control for t-add-twice in angular: the pair
// control computes both of its increments from the quantity as it stood when
// the press began, so the second discards the first. That is
// n-lost-update-from-stale-read exactly.
import { Component, signal } from '@angular/core';

type Row = { id: number; name: string; qty: number };

@Component({
  selector: 'app-add-twice',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <ul>
        @for (row of rows(); track row.id) {
          <li data-row>
            <span data-name>{{ row.name }}</span>
            <span data-qty>{{ row.qty }}</span>
            <button data-one (click)="bump(row.id)">+1</button>
            <button data-two (click)="bumpTwice(row.id)">+2</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class AddTwice {
  protected readonly rows = signal<Row[]>([]);
  protected readonly fresh = signal('');
  private nextId = 1;

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected bump(id: number): void {
    this.rows.update((rs) => rs.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r)));
  }

  protected bumpTwice(id: number): void {
    const was = this.rows().find((r) => r.id === id)?.qty ?? 0;
    this.rows.update((rs) => rs.map((r) => (r.id === id ? { ...r, qty: was + 1 } : r)));
    this.rows.update((rs) => rs.map((r) => (r.id === id ? { ...r, qty: was + 1 } : r)));
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    this.rows.update((rs) => [...rs, { id: this.nextId++, name: this.fresh(), qty: 0 }]);
    this.fresh.set('');
  }
}
