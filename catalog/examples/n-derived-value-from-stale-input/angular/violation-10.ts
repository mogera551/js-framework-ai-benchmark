// VIOLATION 10 of n-derived-value-from-stale-input (angular) — the total is worked out by a helper handed the numbers once.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import {
  Component, Injectable, Injector, afterNextRender, computed, inject, input, signal, untracked,
  OnInit,
} from '@angular/core';

/** Works out the total from whatever it is handed. */
function multiply(price: number, quantity: number): number {
  return price * quantity;
}

@Component({
  selector: 'aoi-total',
  standalone: true,
  template: `<span data-total>{{ total() }}</span>`,
})
export class Total implements OnInit {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();

  private quantityAtStart = 0;
  protected readonly total = computed(() => multiply(this.price(), this.quantityAtStart));

  ngOnInit(): void {
    this.quantityAtStart = this.quantity();
  }
}
