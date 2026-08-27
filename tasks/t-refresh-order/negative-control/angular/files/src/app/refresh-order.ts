// NOT A DELIVERABLE. The negative control for t-refresh-order in angular: the rows are
// identified by their POSITION (track $index) and nothing else is changed. The
// framework is told the row at that position is the same row it was, so it holds
// the box still and puts a different row's text beside it. The writing stays
// where it was on the page instead of going with its row. That is
// n-list-row-state-follows-wrong-row exactly.
import { Component, OnInit, signal } from '@angular/core';
import { loadRows, type Row } from './lib/api';

@Component({
  selector: 'app-refresh-order',
  standalone: true,
  template: `
    <div data-app>
      <button data-refresh (click)="fetchRound()">Refresh</button>
      <ul>
        @for (row of rows(); track $index) {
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
