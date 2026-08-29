// NOT A DELIVERABLE. The negative control for t-reorder-last in angular: every
// addition a reorder makes is computed from the quantity as it stood when the
// press began, so all but the last are discarded. That is
// n-lost-update-from-stale-read exactly.
import { Component, signal } from '@angular/core';

type Row = { id: number; name: string; qty: number };

@Component({
  selector: 'app-reorder-last',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <button data-save (click)="save()">Save</button>
      <button data-reorder (click)="reorder()">Reorder</button>
      <span data-saved>{{ saved() }}</span>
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
export class ReorderLast {
  protected readonly rows = signal<Row[]>([]);
  protected readonly fresh = signal('');
  protected readonly saved = signal(0);
  private nextId = 1;

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected bump(id: number): void {
    this.rows.update((rs) => rs.map((r) => (r.id === id ? { ...r, qty: r.qty + 1 } : r)));
  }

  protected save(): void {
    this.saved.set(this.rows().reduce((sum, r) => sum + r.qty, 0));
  }

  protected reorder(): void {
    for (const row of this.rows()) {
      const was = row.qty;
      for (let i = 0; i < this.saved(); i++) {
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
