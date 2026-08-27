// The reference implementation of t-step-back for angular.
//
// The list and the total move in one step, so no state written down is a state
// the page was never meant to be in, and stepping back can only land on one it
// was.
import { Component, effect, signal } from '@angular/core';

type Snap = { rows: string[]; total: number };

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

@Component({
  selector: 'app-step-back',
  standalone: true,
  template: `
    <div data-app>
      <input data-new [value]="fresh()" (input)="writeFresh($event)" />
      <button data-add (click)="add()">Add</button>
      <button data-back (click)="stepBack()" [disabled]="depth() < 2">Step back</button>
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
  protected readonly depth = signal(1);
  // The stack is a plain field, not a signal: it is not what the page renders,
  // and an effect that read what it writes would schedule itself.
  private past: Snap[] = [{ rows: [], total: 0 }];

  // Every state the page shows is written down, so Step back has somewhere to
  // go.
  private readonly writeItDown = effect(() => {
    const nowRows = this.rows();
    const nowTotal = this.total();
    const top = this.past[this.past.length - 1];
    if (top.total === nowTotal && same(top.rows, nowRows)) return;
    this.past.push({ rows: nowRows, total: nowTotal });
    this.depth.set(this.past.length);
  });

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

  protected stepBack(): void {
    if (this.past.length < 2) return;
    const there = this.past[this.past.length - 2];
    this.past.pop();
    this.rows.set(there.rows);
    this.total.set(there.total);
    this.depth.set(this.past.length);
  }
}
