// NOT A DELIVERABLE. The negative control for t-filtered-summary in angular:
// the summary is held in state and rebuilt when a row is added and not when the
// search changes. That is n-derived-value-from-stale-input exactly.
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
  protected readonly summary = signal('0 of 0 shown');

  protected readonly shown = computed(() => matching(this.rows(), this.search()));

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected writeSearch(e: Event): void {
    this.search.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    const next = [...this.rows(), this.fresh()];
    this.rows.set(next);
    this.summary.set(`${matching(next, this.search()).length} of ${next.length} shown`);
    this.fresh.set('');
  }
}
