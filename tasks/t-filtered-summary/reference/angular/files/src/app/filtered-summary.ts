// The reference implementation of t-filtered-summary for angular.
//
// The summary is worked out from both the rows and the search, every time.
import { Component, computed, signal } from '@angular/core';

function matching(rows: string[], search: string): string[] {
  const needle = search.trim().toLowerCase();
  return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
}

@Component({
  selector: 'app-filtered-summary',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <input data-search [value]="search()" (input)="writeSearch($event)" />
      <ul>
        @for (row of shown(); track $index) {
          <li data-row>{{ row }}</li>
        }
      </ul>
      <span data-summary>{{ summary() }}</span>
    </div>
  `,
})
export class FilteredSummary {
  protected readonly rows = signal<string[]>([]);
  protected readonly search = signal('');
  protected readonly fresh = signal('');

  protected readonly shown = computed(() => matching(this.rows(), this.search()));
  protected readonly summary = computed(
    () => `${this.shown().length} of ${this.rows().length} shown`,
  );

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected writeSearch(e: Event): void {
    this.search.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    this.rows.update((rs) => [...rs, this.fresh()]);
    this.fresh.set('');
  }
}
