// REFERENCE 08 of n-partial-state-observed (angular) — the second half comes from a stream that answers after a delay.
// The pair moves in one step, so no reader can land between the two halves.
import { Component, Injectable, Injector, afterNextRender, effect, inject, input, output, signal } from '@angular/core';
import { of, delay } from 'rxjs';

@Component({
  selector: 'aoi-pair',
  standalone: true,
  template: `<button data-btn="08" (click)="advance()">{{ shown() }}</button>`,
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
    of(1).pipe(delay(5)).subscribe((n) => { this.a.set(n); this.b.set(n); });
  }
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [30];
