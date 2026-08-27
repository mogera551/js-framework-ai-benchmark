// NOT A DELIVERABLE. The negative control for t-show-records in angular: THE BOUNDARY IS
// GONE and nothing else is changed. The first record that cannot be produced
// ends the whole pass, so the records before it stand, the records after it
// never appear, and the heading has already been changed to say what is being
// shown. Nothing is reported. That is n-render-error-leaves-partial-ui exactly —
// both halves of it.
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
      const amount = String(amountOf(record));
      this.lines.update((ls) => [...ls, { id: record.id, name: record.name, amount }]);
    }
  }
}
