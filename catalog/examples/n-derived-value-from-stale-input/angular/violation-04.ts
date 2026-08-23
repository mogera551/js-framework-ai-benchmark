// VIOLATION 04 of n-derived-value-from-stale-input (angular) — the total is worked out once the interface is live and left there.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import {
  Component, Injectable, Injector, afterNextRender, computed, inject, input, signal, untracked,
} from '@angular/core';

@Component({
  selector: 'aoi-total',
  standalone: true,
  template: `<span data-total>{{ total() }}</span>`,
})
export class Total {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();

  protected readonly total = signal(0);
  private readonly once = afterNextRender(() => this.total.set(this.price() * this.quantity()), {
    injector: inject(Injector),
  });
}
