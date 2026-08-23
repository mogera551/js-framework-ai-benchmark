// VIOLATION 07 of n-partial-state-observed (angular) — the second half is written by a child that answers on a later turn.
// The pair is committed in two steps, and because the second leaves the turn a
// reader sees 1:0 — a combination that was never intended to exist.
import { Component, Injectable, Injector, afterNextRender, effect, inject, input, output, signal } from '@angular/core';


/** Finishes the pair when it sees the first half move — but on a later turn, so
    the parent's own change and the child's reply are two separate commits. */
@Component({
  selector: 'aoi-pair-half',
  standalone: true,
  template: `<span></span>`,
})
export class PairHalf {
  readonly a = input.required<number>();
  readonly b = input.required<number>();
  readonly second = output<void>();
  private readonly watch = effect(() => {
    if (this.a() === 1 && this.b() === 0) setTimeout(() => this.second.emit(), 0);
  });
}

@Component({
  selector: 'aoi-pair',
  standalone: true,
  imports: [PairHalf],
  template: `<aoi-pair-half [a]="a()" [b]="b()" (second)="b.set(1)" /><button data-btn="07" (click)="advance()">{{ shown() }}</button>`,
})
export class Pair {
  readonly onObserve = input.required<(a: number, b: number) => void>();

  protected readonly a = signal(0);
  protected readonly b = signal(0);

  // The reader has to run every time either half moves, which is what a
  // computed the template reads is.
  protected shown(): string {
    this.onObserve()(this.a(), this.b());
    return `${this.a()}:${this.b()}`;
  }

  protected advance(): void {
    this.a.set(1);
  }
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [8, 30];
