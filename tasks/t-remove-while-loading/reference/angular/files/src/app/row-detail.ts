// The reference implementation of t-remove-while-loading for angular.
import { Component, effect, signal } from '@angular/core';
import { loadDetail, ROWS, type Row } from '../lib/api';

@Component({
  selector: 'app-row-detail',
  standalone: true,
  template: `
    <div data-app>
      <ul>
        @for (row of items(); track row.id) {
          <li data-row [attr.data-row-id]="row.id">
            <button data-select [attr.data-select-id]="row.id" (click)="selected.set(row.id)">{{ row.label }}</button>
            <button data-remove [attr.data-remove-id]="row.id" (click)="remove(row.id)">Remove</button>
          </li>
        }
      </ul>
      <div data-panel>
        <span data-state>{{ state() }}</span>
        <span data-detail>{{ detail() }}</span>
      </div>
    </div>
  `,
})
export class RowDetail {
  protected readonly items = signal<Row[]>([...ROWS]);
  protected readonly selected = signal<string | null>(null);
  protected readonly detail = signal('');
  protected readonly state = signal<'idle' | 'loading' | 'ready'>('idle');

  constructor() {
    effect((onCleanup) => {
      const id = this.selected();
      if (id === null) {
        this.detail.set('');
        this.state.set('idle');
        return;
      }
      let alive = true;
      this.detail.set('');
      this.state.set('loading');
      loadDetail(id).then((text) => {
        if (!alive) return;
        this.detail.set(text);
        this.state.set('ready');
      });
      onCleanup(() => { alive = false; });
    });
  }

  protected remove(id: string): void {
    this.items.update((was) => was.filter((r) => r.id !== id));
    if (this.selected() === id) this.selected.set(null);
  }
}
