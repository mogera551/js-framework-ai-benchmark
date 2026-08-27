// NOT A DELIVERABLE. The negative control for t-group-records in angular:
//
// THE BOUNDARY IS AROUND THE GROUP INSTEAD OF AROUND THE RECORD, and nothing
// else is changed. It contains the failure perfectly well - nothing crashes,
// the other group is untouched, something is reported - and it still loses the
// two records either side of the one that failed, and names the group rather
// than the record. That is n-render-error-leaves-partial-ui: containment that
// is real and much too wide.
import { Component, computed, signal } from '@angular/core';
import { GROUPS, amountOf } from './groups';

type Row = { id: string; name: string; amount: string };
type Shown = { id: string; name: string; rows: Row[] };

@Component({
  selector: 'app-grouped-records',
  standalone: true,
  template: `
    <div data-app>
      <button data-fish (click)="show('fish')">Show fish</button>
      <button data-all (click)="show('all')">Show everything</button>
      @for (group of shown(); track group.id) {
        <section data-group>
          <h2 data-group-name>{{ group.name }}</h2>
          <ul>
            @for (row of group.rows; track row.id) {
              <li data-row>
                <span data-name>{{ row.name }}</span>
                <span data-amount>{{ row.amount }}</span>
              </li>
            }
          </ul>
        </section>
      }
      <ul>
        @for (problem of problems(); track problem) {
          <li data-problem>{{ problem }}</li>
        }
      </ul>
      <span data-total>{{ total() }}</span>
    </div>
  `,
})
export class GroupedRecords {
  protected readonly shown = signal<Shown[]>([]);
  protected readonly problems = signal<string[]>([]);

  protected readonly total = computed(() =>
    this.shown().flatMap((g) => g.rows).filter((r) => r.amount !== 'unavailable').length);

  protected show(which: 'fish' | 'all'): void {
    this.shown.set([]);
    this.problems.set([]);
    const wanted = which === 'all' ? GROUPS : GROUPS.filter((g) => g.name === 'Fish');
    for (const group of wanted) {
      try {
        const rows: Row[] = [];
        for (const record of group.records) {
          rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
        }
        this.shown.update((gs) => [...gs, { id: group.id, name: group.name, rows }]);
      } catch (e) {
        this.shown.update((gs) => [...gs, { id: group.id, name: group.name, rows: [] }]);
        this.problems.update((ps) => [...ps, `${group.name}: ${(e as Error).message}`]);
      }
    }
  }
}
