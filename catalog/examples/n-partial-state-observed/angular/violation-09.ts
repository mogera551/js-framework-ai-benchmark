// VIOLATION 09 of n-partial-state-observed (angular) — the second half is written when a loader answers.
// The pair is committed in two steps, and because the second leaves the turn a
// reader sees 1:0 — a combination that was never intended to exist.
import { Component, Injectable, Injector, afterNextRender, effect, inject, input, output, signal } from '@angular/core';


@Component({
  selector: 'aoi-pair',
  standalone: true,
  template: `<button data-btn="09" (click)="advance()">{{ shown() }}</button>`,
})
export class Pair {
  readonly onObserve = input.required<(a: number, b: number) => void>();

  protected readonly a = signal(0);
  protected readonly b = signal(0);
  private loadSecond(): Promise<number> {
    return new Promise((resolve) => setTimeout(() => resolve(1), 5));
  }

  // The reader has to run every time either half moves, which is what a
  // computed the template reads is.
  protected shown(): string {
    this.onObserve()(this.a(), this.b());
    return `${this.a()}:${this.b()}`;
  }

  protected advance(): void {
    this.a.set(1);
    void this.loadSecond().then((n) => this.b.set(n));
  }
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [30];
