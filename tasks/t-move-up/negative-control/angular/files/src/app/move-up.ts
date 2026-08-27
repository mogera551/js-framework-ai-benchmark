// NOT A DELIVERABLE. The negative control for t-move-up in angular: the rows are
// identified by their POSITION (track $index) and nothing else is changed. The two
// texts trade places and the two boxes do not, so each of the two rows is
// wearing the other's writing. That is n-list-row-state-follows-wrong-row exactly.
import { Component, signal } from '@angular/core';
import { ROWS, type Row } from './rows';

@Component({
  selector: 'app-move-up',
  standalone: true,
  template: `
    <div data-app>
      <ul>
        @for (row of rows(); track $index; let i = $index) {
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
