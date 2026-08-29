// VIOLATION 05 of n-derived-value-from-stale-input (angular) — the inputs are copied into fields as soon as they exist.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import {
  Component, Injectable, Injector, afterNextRender, computed, inject, input, signal, untracked,
  OnInit,
} from '@angular/core';

@Component({
  selector: 'aoi-total',
  standalone: true,
  template: `<span data-total>{{ total() }}</span>`,
})
export class Total implements OnInit {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();

  private priceAtStart = 0;
  private quantityAtStart = 0;
  protected readonly total = computed(() => this.priceAtStart * this.quantityAtStart);

  ngOnInit(): void {
    this.priceAtStart = this.price();
    this.quantityAtStart = this.quantity();
  }
}
