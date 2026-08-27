// NOT A DELIVERABLE. The negative control for t-unwatch-all in angular: the
// effect subscribes a newly watched row and never undoes one that has come
// off, so a row that has been unwatched goes on answering. That is
// n-subscription-outlives-view exactly.
//
// Note what is NOT wrong: one subscription per watched row, so two watched
// rows still answer twice and every shipped assertion passes.
import { Component, effect, signal } from '@angular/core';
import { pulse, subscribe } from './lib/feed';

const ROWS = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Bravo' },
];

@Component({
  selector: 'app-unwatch-all',
  standalone: true,
  template: `
    <div data-app>
      <button data-pulse (click)="ping()">Pulse</button>
      <button data-unwatch-all (click)="unwatchAll()">Unwatch all</button>
      <span data-count>{{ count() }}</span>
      <ul>
        @for (row of rows; track row.id) {
          <li data-row [attr.data-row-id]="row.id" [attr.data-watching]="isWatched(row.id) ? 'yes' : 'no'">
            <span data-label>{{ row.label }}</span>
            <button data-watch [attr.data-watch-id]="row.id" (click)="toggle(row.id)">
              {{ isWatched(row.id) ? 'Unwatch' : 'Watch' }}
            </button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class UnwatchAll {
  protected readonly rows = ROWS;
  protected readonly count = signal(0);
  protected readonly watched = signal<string[]>([]);

  private readonly live = new Map<string, () => void>();

  private readonly listen = effect(() => {
    const on = this.watched();
    for (const id of on) {
      if (!this.live.has(id)) this.live.set(id, subscribe(() => this.count.update((n) => n + 1)));
    }
  });

  protected isWatched(id: string): boolean {
    return this.watched().includes(id);
  }

  protected toggle(id: string): void {
    this.watched.update((on) => (on.includes(id) ? on.filter((x) => x !== id) : [...on, id]));
  }

  protected unwatchAll(): void {
    this.watched.set([]);
  }

  protected ping(): void {
    pulse();
  }
}
