// The reference implementation of t-tally-board for angular.
//
// Every change to the board goes through src/lib/tally.ts, which is where the
// task's logic is. The component holds the list and renders it.
import { Component, computed, signal } from '@angular/core';
import { START, bump, reset, total, type Tally } from '../lib/tally';

@Component({
  selector: 'app-tally-board',
  standalone: true,
  template: `
    <div data-app>
      <ul>
        @for (tally of tallies(); track tally.id) {
          <li data-row>
            <span data-label>{{ tally.label }}</span>
            <span data-count>{{ tally.count }}</span>
            <button data-bump (click)="count(tally.id)">Count</button>
          </li>
        }
      </ul>
      <span data-total>{{ sum() }}</span>
      <button data-reset (click)="startAgain()">Start again</button>
    </div>
  `,
})
export class TallyBoard {
  protected readonly tallies = signal<Tally[]>(START);
  protected readonly sum = computed(() => total(this.tallies()));

  protected count(id: string): void {
    this.tallies.update((was) => bump(was, id));
  }

  protected startAgain(): void {
    this.tallies.update((was) => reset(was));
  }
}
