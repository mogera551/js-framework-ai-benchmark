// The starting tree of t-step-back for angular - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the list, the running total and Add, with
// no way to step back and nothing written down to step back to. It builds, and
// it fails the core acceptance set.
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-step-back',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <ul>
        @for (row of rows(); track $index) {
          <li data-row>{{ row }}</li>
        }
      </ul>
      <span data-total>{{ total() }}</span>
    </div>
  `,
})
export class StepBack {
  protected readonly rows = signal<string[]>([]);
  protected readonly total = signal(0);
  protected readonly fresh = signal('');
  protected writeFresh(e: Event): void {
    this.fresh.set((e.target as HTMLInputElement).value);
  }

  protected add(): void {
    if (!this.fresh().trim()) return;
    const next = [...this.rows(), this.fresh()];
    const sum = next.reduce((n, word) => n + word.length, 0);
    this.rows.set(next);
    this.total.set(sum);
    this.fresh.set('');
  }
}
