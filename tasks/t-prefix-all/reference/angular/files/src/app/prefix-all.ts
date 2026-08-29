// The reference implementation of t-prefix-all for angular.
//
// The editor is given the draft to show. That one binding is the whole of the
// norm this task targets: leave it off and the bulk rename still reaches every
// row and the count still follows the picked one and every shipped test passes,
// while the editor stops showing the row it is editing.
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
      <button data-prefix (click)="prefixAll()">Prefix</button>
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

  protected prefixAll(): void {
    const row = this.pickedRow();
    this.rows.update((rs) => rs.map((r) => ({ ...r, name: `New ${r.name}` })));
    if (row) this.draft.set(`New ${row.name}`);
  }
}
