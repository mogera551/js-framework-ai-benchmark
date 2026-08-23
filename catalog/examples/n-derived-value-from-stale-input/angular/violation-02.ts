// VIOLATION 02 of n-derived-value-from-stale-input (angular) — the total is put in a signal once and never written again.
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

  protected readonly total = signal(0);

  ngOnInit(): void {
    this.total.set(this.price() * this.quantity());
  }
}
