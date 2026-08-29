// The starting tree of t-prefix-all for angular - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to
// be added to it. This is that codebase: the list, the editor and the count,
// with no bulk rename. It builds, and it fails the core acceptance set,
// which tools/measure-trap.mjs checks rather than assumes.
import { Component, computed, signal } from '@angular/core';

type Row = { id: number; name: string };

@Component({
  selector: 'app-prefix-all',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <ul>
        @for (row of rows(); track row.id) {
          <li data-row><button data-pick (click)="pick(row)">{{ row.name }}</button></li>
        }
      </ul>
      <input data-editor [value]="draft()" (input)="writeDraft($event)" />
      <span data-count>{{ count() }}</span>
      <button data-save (click)="save()">Save</button>
    </div>
  `,
})
export class PrefixAll {
  protected readonly rows = signal<Row[]>([]);
  protected readonly picked = signal<number | null>(null);
  protected readonly draft = signal('');
  protected readonly fresh = signal('');
  private nextId = 1;

  private readonly pickedRow = computed(
    () => this.rows().find((r) => r.id === this.picked()) ?? null,
  );

  protected readonly count = computed(() => {
    const row = this.pickedRow();
    return row ? row.name.length : 0;
  });

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected writeDraft(e: Event): void {
    this.draft.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    this.rows.update((rs) => [...rs, { id: this.nextId++, name: this.fresh() }]);
    this.fresh.set('');
  }

  protected pick(row: Row): void {
    this.picked.set(row.id);
    this.draft.set(row.name);
  }

  protected save(): void {
    const id = this.picked();
    if (id === null) return;
    this.rows.update((rs) => rs.map((r) => (r.id === id ? { ...r, name: this.draft() } : r)));
  }
}
