// VIOLATION 10 of n-partial-state-observed (angular) — the halves are written by two effects, the second of which leaves the turn.
// The pair is committed in two steps, and because the second leaves the turn a
// reader sees 1:0 — a combination that was never intended to exist.
import { Component, Injectable, Injector, afterNextRender, effect, inject, input, output, signal } from '@angular/core';


@Component({
  selector: 'aoi-pair',
  standalone: true,
  template: `<button data-btn="10" (click)="advance()">{{ shown() }}</button>`,
})
export class Pair {
  readonly onObserve = input.required<(a: number, b: number) => void>();

  protected readonly a = signal(0);
  protected readonly b = signal(0);
  protected readonly step = signal(0);
  private readonly first = effect(() => { if (this.step() === 1 && this.a() === 0) this.a.set(1); });
  private readonly second = effect(() => {
    if (this.a() === 1 && this.b() === 0) setTimeout(() => this.b.set(1), 5);
  });

  // The reader has to run every time either half moves, which is what a
  // computed the template reads is.
  protected shown(): string {
    this.onObserve()(this.a(), this.b());
    return `${this.a()}:${this.b()}`;
  }

  protected advance(): void {
    this.step.set(1);
  }
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [8, 30];
