// NOT A DELIVERABLE. The negative control for t-prefix-all in angular: the
// reference with the editor s value binding taken away, and nothing else
// changed. The bulk rename still reaches every row; nothing puts the picked
// row s new name into the editor. That is n-control-diverges-from-state exactly.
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
      <input data-editor (input)="writeDraft($event)" />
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
