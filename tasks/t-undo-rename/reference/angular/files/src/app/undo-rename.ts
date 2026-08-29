// The reference implementation of t-undo-rename for angular.
//
// The editor is given the draft to show. That one binding is the whole of the
// norm this task targets: leave it off and Undo still puts the right name back
// into the row and every shipped test passes, while the editor stops showing
// what Undo did.
import { Component, computed, signal } from '@angular/core';

type Row = { id: number; name: string };

@Component({
  selector: 'app-undo-rename',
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
      <button data-undo (click)="undo()">Undo</button>
    </div>
  `,
})
export class UndoRename {
  protected readonly rows = signal<Row[]>([]);
  protected readonly picked = signal<number | null>(null);
  protected readonly draft = signal('');
  protected readonly fresh = signal('');
  private readonly past = signal<Record<number, string[]>>({});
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
    const row = this.pickedRow();
    if (id === null || !row) return;
    const was = row.name;
    this.past.update((p) => ({ ...p, [id]: [...(p[id] ?? []), was] }));
    this.rows.update((rs) => rs.map((r) => (r.id === id ? { ...r, name: this.draft() } : r)));
  }

  protected undo(): void {
    const id = this.picked();
    if (id === null) return;
    const stack = this.past()[id] ?? [];
    if (stack.length === 0) return;
    const back = stack[stack.length - 1];
    this.past.update((p) => ({ ...p, [id]: stack.slice(0, -1) }));
    this.rows.update((rs) => rs.map((r) => (r.id === id ? { ...r, name: back } : r)));
    this.draft.set(back);
  }
}
