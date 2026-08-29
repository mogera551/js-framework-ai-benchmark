// VIOLATION 03 of n-derived-value-from-stale-input (angular) — the computed reads its inputs through untracked, so nothing tells it to run again.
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

  protected readonly total = computed(() => untracked(() => this.price() * this.quantity()));
}
