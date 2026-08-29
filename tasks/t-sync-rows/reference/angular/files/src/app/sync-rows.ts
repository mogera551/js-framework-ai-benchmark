// The reference implementation of t-sync-rows for angular.
//
// What arrives from the service is shown as it arrives: a row keeps the id the
// service gave it. A sync that brings in a new row inserts one row, and a sync
// that brings in nothing new changes nothing at all.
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
      this.rows.set(next);
    });
  }
}
