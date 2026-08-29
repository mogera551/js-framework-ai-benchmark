// The starting tree of t-move-up for angular - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the rows and their boxes, with no way to
// move a row. It builds, and it fails the core acceptance set.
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
          </li>
        }
      </ul>
    </div>
  `,
})
export class MoveUp {
  protected readonly rows = signal<Row[]>(ROWS);
}
