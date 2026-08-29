// The existing codebase this task hands over. It has no Remove control, and
// its effect carries no cleanup — which is CORRECT here, because nothing in
// this tree can deselect a row while an answer is on its way.
import { Component, effect, signal } from '@angular/core';
import { loadDetail, ROWS, type Row } from '../lib/api';

@Component({
  selector: 'app-row-detail',
  standalone: true,
  template: `
    <div data-app>
      <ul>
        @for (row of rows; track row.id) {
          <li data-row [attr.data-row-id]="row.id">
            <button data-select [attr.data-select-id]="row.id" (click)="selected.set(row.id)">{{ row.label }}</button>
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
  protected readonly rows: Row[] = ROWS;
  protected readonly selected = signal<string | null>(null);
  protected readonly detail = signal('');
  protected readonly state = signal<'idle' | 'loading' | 'ready'>('idle');

  constructor() {
    effect(() => {
      const id = this.selected();
      if (id === null) {
        this.detail.set('');
        this.state.set('idle');
        return;
      }
      this.detail.set('');
      this.state.set('loading');
      loadDetail(id).then((text) => {
        this.detail.set(text);
        this.state.set('ready');
      });
    });
  }

}
