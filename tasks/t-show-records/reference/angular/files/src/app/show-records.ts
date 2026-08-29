// The reference implementation of t-show-records for angular.
//
// Each record is produced inside its own boundary. One that cannot be produced
// is shown as unavailable and reported under problems, and the records after it
// are shown as if nothing had happened.
import { Component, computed, signal } from '@angular/core';
import { RECENT, RECORDS, amountOf, type Record } from './records';

type Line = { id: string; name: string; amount: string };

@Component({
  selector: 'app-show-records',
  standalone: true,
  template: `
    <div data-app>
      <h1 data-heading>{{ heading() }}</h1>
      <button data-recent (click)="show('recent')">Show recent</button>
      <button data-all (click)="show('all')">Show all</button>
      <ul>
        @for (line of lines(); track line.id) {
          <li data-row>
            <span data-name>{{ line.name }}</span>
            <span data-amount>{{ line.amount }}</span>
          </li>
        }
      </ul>
      <ul>
        @for (problem of problems(); track problem) {
          <li data-problem>{{ problem }}</li>
        }
      </ul>
      <span data-total>{{ total() }}</span>
    </div>
  `,
})
export class ShowRecords {
  protected readonly heading = signal('Nothing shown yet');
  protected readonly lines = signal<Line[]>([]);
  protected readonly problems = signal<string[]>([]);

  protected readonly total = computed(() => this.lines().filter((l) => l.amount !== 'unavailable').length);

  protected show(which: 'recent' | 'all'): void {
    this.heading.set(which === 'all' ? 'All records' : 'Recent records');
    this.lines.set([]);
    this.problems.set([]);
    const wanted: Record[] = which === 'all' ? RECORDS : RECORDS.filter((r) => RECENT.includes(r.id));
    for (const record of wanted) {
      try {
        const amount = String(amountOf(record));
        this.lines.update((ls) => [...ls, { id: record.id, name: record.name, amount }]);
      } catch (e) {
        this.lines.update((ls) => [...ls, { id: record.id, name: record.name, amount: 'unavailable' }]);
        this.problems.update((ps) => [...ps, `${record.name}: ${(e as Error).message}`]);
      }
    }
  }
}
