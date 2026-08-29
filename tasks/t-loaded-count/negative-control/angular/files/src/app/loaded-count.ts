// NOT A DELIVERABLE. The negative control for t-loaded-count in angular: the status
// and the rows are no longer one step. The status says ready while the rows are
// still on their way, the note is written against that page, and it says so for
// good. That is n-partial-state-observed exactly.
import { Component, effect, signal } from '@angular/core';
import { loadRows } from './lib/api';

@Component({
  selector: 'app-loaded-count',
  standalone: true,
  template: `
    <div data-app>
      <button data-load (click)="load()">Load</button>
      <span data-status>{{ status() }}</span>
      <ul>
        @for (row of rows(); track row) {
          <li data-row>{{ row }}</li>
        }
      </ul>
      <span data-note>{{ note() }}</span>
    </div>
  `,
})
export class LoadedCount {
  protected readonly rows = signal<string[]>([]);
  protected readonly status = signal<'idle' | 'loading' | 'ready'>('idle');
  protected readonly note = signal('');
  private was: 'idle' | 'loading' | 'ready' = 'idle';

  // What the page loaded, noted when loading finishes and not again.
  private readonly noteIt = effect(() => {
    const now = this.status();
    const many = this.rows().length;
    if (this.was !== 'ready' && now === 'ready') this.note.set(`Loaded ${many} rows`);
    this.was = now;
  });

  protected load(): void {
    this.status.set('loading');
    void loadRows(this.rows().length).then((next) => {
      this.status.set('ready');
      setTimeout(() => this.rows.set(next), 0);
    });
  }
}
