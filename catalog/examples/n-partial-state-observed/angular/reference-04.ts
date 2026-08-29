// REFERENCE 04 of n-partial-state-observed (angular) — the second half is written when a promise that waits on a timer resolves.
// The pair moves in one step, so no reader can land between the two halves.
import { Component, Injectable, Injector, afterNextRender, effect, inject, input, output, signal } from '@angular/core';


@Component({
  selector: 'aoi-pair',
  standalone: true,
  template: `<button data-btn="04" (click)="advance()">{{ shown() }}</button>`,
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
    void new Promise<void>((r) => setTimeout(r, 5)).then(() => { this.a.set(1); this.b.set(1); });
  }
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [30];
