// REFERENCE 03 of n-derived-value-from-stale-input (angular) — the computed reads its inputs through untracked, so nothing tells it to run again.
// The total is worked out from the inputs as they are, so moving the quantity
// moves the total with it.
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

  protected readonly total = computed(() => this.price() * this.quantity());
}
