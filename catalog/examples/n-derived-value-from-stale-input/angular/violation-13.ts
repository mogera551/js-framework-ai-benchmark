// VIOLATION 13 of n-derived-value-from-stale-input (angular) — the computed closes over what the inputs said the first time it was asked.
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

  private startedAt = 0;
  protected readonly total = computed(() => this.startedAt);

  ngOnInit(): void {
    this.startedAt = this.price() * this.quantity();
  }
}
