// The reference implementation of t-reorder-last for angular.
//
// Reordering adds one at a time, and each addition is expressed against
// whatever the quantity is when it is applied.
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
      for (let i = 0; i < this.saved(); i++) this.bump(row.id);
    }
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    this.rows.update((rs) => [...rs, { id: this.nextId++, name: this.fresh(), qty: 0 }]);
    this.fresh.set('');
  }
}
