// The reference implementation of t-group-records for angular.
//
// Each RECORD is produced inside its own boundary. A record that cannot be
// produced is shown as unavailable and named under problems; the records either
// side of it, in the same group, are shown as if nothing had happened.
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
      const rows: Row[] = [];
      for (const record of group.records) {
        try {
          rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
        } catch (e) {
          rows.push({ id: record.id, name: record.name, amount: 'unavailable' });
          this.problems.update((ps) => [...ps, `${record.name}: ${(e as Error).message}`]);
        }
      }
      this.shown.update((gs) => [...gs, { id: group.id, name: group.name, rows }]);
    }
  }
}
