// The reference implementation of t-member-table for angular.
import { Component, computed, signal } from '@angular/core';
import { MEMBERS } from '../lib/members';

type Column = 'name' | 'town' | 'joined';

@Component({
  selector: 'app-member-table',
  standalone: true,
  template: `
    <div data-app>
      <input data-search [value]="typed()" (input)="search($event)" />
      <table>
        <thead>
          <tr>
            @for (c of columns; track c.id) {
              <th>
                <button [attr.data-heading]="c.id" (click)="sort(c.id)">
                  {{ c.title }} <span data-way>{{ c.id !== by() ? '' : down() ? 'down' : 'up' }}</span>
                </button>
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (m of shown(); track m.id) {
            <tr data-member>
              <td data-name>{{ m.name }}</td>
              <td data-town>{{ m.town }}</td>
              <td data-joined>{{ m.joined }}</td>
            </tr>
          }
        </tbody>
      </table>
      <p data-count>{{ shown().length }} of {{ all }} members</p>
      @if (shown().length === 0) {
        <p data-none>no member matches</p>
      }
    </div>
  `,
})
export class MemberTable {
  protected readonly columns: { id: Column; title: string }[] = [{ id: 'name', title: 'Name' }, { id: 'town', title: 'Town' }, { id: 'joined', title: 'Joined' }];
  protected readonly all = MEMBERS.length;
  protected readonly typed = signal('');
  protected readonly by = signal<Column | null>(null);
  protected readonly down = signal(false);
  protected readonly shown = computed(() => {
    const wanted = this.typed().trim().toLowerCase();
    const found = MEMBERS.filter((m) => m.name.toLowerCase().includes(wanted) || m.town.toLowerCase().includes(wanted));
    const by = this.by();
    const way = this.down() ? -1 : 1;
    return by ? found.sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0) * way) : found;
  });

  protected search(e: Event): void {
    this.typed.set((e.target as HTMLInputElement).value);
  }

  protected sort(column: Column): void {
    this.down.set(column === this.by() && !this.down());
    this.by.set(column);
  }
}
