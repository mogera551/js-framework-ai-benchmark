// VIOLATION 08 of n-derived-value-from-stale-input (angular) — the numbers are read into a plain object once.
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

  private readonly inputs = { price: 0, quantity: 0 };
  protected readonly total = computed(() => this.inputs.price * this.inputs.quantity);

  ngOnInit(): void {
    this.inputs.price = this.price();
    this.inputs.quantity = this.quantity();
  }
}
