// The reference implementation of t-refresh-order for angular.
//
// The rows are identified by the row's own id (track row.id), so when the service
// sends the list back in another order the framework moves each box with its
// row rather than leaving it where it was.
import { Component, OnInit, signal } from '@angular/core';
import { loadRows, type Row } from './lib/api';

@Component({
  selector: 'app-refresh-order',
  standalone: true,
  template: `
    <div data-app>
      <button data-refresh (click)="fetchRound()">Refresh</button>
      <ul>
        @for (row of rows(); track row.id) {
          <li data-row>
            <span data-text>{{ row.text }}</span>
            <input data-note />
          </li>
        }
      </ul>
    </div>
  `,
})
export class RefreshOrder implements OnInit {
  protected readonly rows = signal<Row[]>([]);
  private round = 0;

  ngOnInit(): void {
    this.fetchRound();
  }

  protected fetchRound(): void {
    void loadRows(this.round).then((next) => {
      this.round += 1;
      this.rows.set(next);
    });
  }
}
