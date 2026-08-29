// VIOLATION 14 of n-derived-value-from-stale-input (angular) — the computed is created inside untracked, which is where its inputs are read.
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

  protected total = computed(() => 0);

  ngOnInit(): void {
    this.total = untracked(() => {
      const at = this.price() * this.quantity();
      return computed(() => at);
    });
  }
}
