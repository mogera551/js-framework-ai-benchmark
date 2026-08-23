// REFERENCE 12 of n-partial-state-observed (angular) — the halves live in two services and the second publishes on a later turn.
// The pair moves in one step, so no reader can land between the two halves.
import { Component, Injectable, Injector, afterNextRender, effect, inject, input, output, signal } from '@angular/core';


@Injectable()
export class FirstHalf {
  readonly value = signal(0);
  move() { this.value.set(1); }
}

@Injectable()
export class SecondHalf {
  readonly value = signal(0);
  /** Publishes on a later turn, the way a service fed by a request does. */
  move() { setTimeout(() => this.value.set(1), 5); }
}

@Component({
  selector: 'aoi-pair',
  standalone: true,
  providers: [FirstHalf, SecondHalf],
  template: `<button data-btn="12" (click)="advance()">{{ shown() }}</button>`,
})
export class Pair {
  readonly onObserve = input.required<(a: number, b: number) => void>();

  protected readonly a = signal(0);
  protected readonly b = signal(0);
  private readonly firstHalf = inject(FirstHalf);
  private readonly secondHalf = inject(SecondHalf);

  // The reader has to run every time either half moves, which is what a
  // computed the template reads is.
  protected shown(): string {
    this.onObserve()(this.firstHalf.value(), this.secondHalf.value());
    return `${this.firstHalf.value()}:${this.secondHalf.value()}`;
  }

  protected advance(): void {
    setTimeout(() => { this.firstHalf.value.set(1); this.secondHalf.value.set(1); }, 5);
  }
}

/** One pass per entry, waiting that many milliseconds. A single pass would
    close a seam the code really has, and report the variant as clean. */
export const steps: number[] = [30];
