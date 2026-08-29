// VIOLATION 01 of n-derived-value-from-stale-input (angular) — the total is worked out once, when the inputs first exist, and kept in a field.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import {
  Component, Injectable, Injector, afterNextRender, computed, inject, input, signal, untracked,
  OnInit,
} from '@angular/core';

@Component({
  selector: 'aoi-total',
  standalone: true,
  template: `<span data-total>{{ total }}</span>`,
})
export class Total implements OnInit {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();

  protected total = 0;

  ngOnInit(): void {
    this.total = this.price() * this.quantity();
  }
}
