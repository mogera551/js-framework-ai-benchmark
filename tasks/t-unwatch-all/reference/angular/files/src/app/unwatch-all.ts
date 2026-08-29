// The reference implementation of t-unwatch-all for angular.
//
// One subscription per watched row, kept in a map keyed by the row, and the
// effect reconciles that map against the set of watched rows: subscribe what is
// newly on, undo what has come off. The undoing is the whole of the norm this
// task targets.
//
// NO CHILD COMPONENT, unlike the other four. A component rendered inside an
// @for never appeared under this task's mounting shim — zoneless, just-in-time,
// one detectChanges — and every assertion failed on a row that was not there.
// The other four frameworks give a row its own component because that is their
// idiom; here the rows are markup and the subscriptions are reconciled, which
// says the same thing in Angular's.
//
// THE MAP IS WHAT KEEPS ONE SUBSCRIPTION PER ROW. A first version subscribed
// once for every watched row on every run of the effect, so watching a second
// row left three subscriptions where two were asked for — and the negative
// control built from it failed a SHIPPED assertion, which is not what a trap
// task is. measure-trap said so: caught was three where two was claimed.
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
    for (const [id, off] of [...this.live]) {
      if (!on.includes(id)) {
        off();
        this.live.delete(id);
      }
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
