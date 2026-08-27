// NOT A DELIVERABLE. The negative control for t-history-list in angular: the
// count is written in a later flush than the list, so the page renders once
// with the two out of step and the history records it. That is
// n-partial-state-observed exactly.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-history-list',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <ul>
        @for (row of rows(); track $index) {
          <li data-row>{{ row }}</li>
        }
      </ul>
      <span data-count>{{ count() }}</span>
      <ol>
        @for (entry of history(); track $index) {
          <li data-entry>{{ entry }}</li>
        }
      </ol>
    </div>
  `,
})
export class HistoryList {
  protected readonly rows = signal<string[]>([]);
  protected readonly count = signal(0);
  protected readonly fresh = signal('');
  protected readonly history = signal<string[]>(['0 rows, count 0']);
  private last = '0 rows, count 0';

  // The history records every state the page shows, in the order it shows them.
  private readonly record = effect(() => {
    const now = `${this.rows().length} rows, count ${this.count()}`;
    if (now === this.last) return;
    this.last = now;
    this.history.update((h) => [...h, now]);
  });

  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    const next = [...this.rows(), this.fresh()];
    this.rows.set(next);
    setTimeout(() => this.count.set(next.length), 0);
    this.fresh.set('');
  }
}
