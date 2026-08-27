// NOT A DELIVERABLE. The negative control for t-sync-rows in angular: every answer from
// the service is given ids STAMPED WITH THE FETCH THEY CAME BACK ON, and nothing
// else is changed. Every row is therefore a new row on every sync — including a
// sync that brought back exactly what the page was already showing — so every
// row is thrown away and made again, and the note somebody was writing goes with
// it. That is n-list-row-interaction-lost exactly.
import { Component, OnInit, signal } from '@angular/core';
import { loadRows, type Row } from './lib/api';

@Component({
  selector: 'app-sync-rows',
  standalone: true,
  template: `
    <div data-app>
      <button data-sync (click)="sync()">Sync</button>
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
export class SyncRows implements OnInit {
  protected readonly rows = signal<Row[]>([]);
  private round = 0;

  ngOnInit(): void {
    this.sync();
  }

  protected sync(): void {
    void loadRows(this.round).then((next) => {
      this.round += 1;
      this.rows.set(next.map((r) => ({ ...r, id: `${this.round}-${r.id}` })));
    });
  }
}
