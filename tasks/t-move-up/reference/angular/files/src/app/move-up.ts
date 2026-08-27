// The reference implementation of t-move-up for angular.
//
// The rows are identified by the row's own id (track row.id), so when two rows swap
// the framework moves each box with its row rather than leaving it where it
// was.
import { Component, signal } from '@angular/core';
import { ROWS, type Row } from './rows';

@Component({
  selector: 'app-move-up',
  standalone: true,
  template: `
    <div data-app>
      <ul>
        @for (row of rows(); track row.id; let i = $index) {
          <li data-row>
            <span data-text>{{ row.text }}</span>
            <input data-note />
            <button data-up (click)="moveUp(i)" [disabled]="i === 0">Move up</button>
          </li>
        }
      </ul>
    </div>
  `,
})
export class MoveUp {
  protected readonly rows = signal<Row[]>(ROWS);

  protected moveUp(at: number): void {
    if (at < 1) return;
    this.rows.update((rs) => {
      const next = [...rs];
      [next[at - 1], next[at]] = [next[at], next[at - 1]];
      return next;
    });
  }
}
