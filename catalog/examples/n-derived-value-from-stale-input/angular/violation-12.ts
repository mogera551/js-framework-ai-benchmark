// VIOLATION 12 of n-derived-value-from-stale-input (angular) — the total is stored in a service once.
// The quantity moves and the total stays where it was, so what is on the screen
// no longer follows from its inputs.
import {
  Component, Injectable, Injector, afterNextRender, computed, inject, input, signal, untracked,
  OnInit,
} from '@angular/core';

@Injectable()
class Totals {
  readonly value = signal(0);
}

@Component({
  selector: 'aoi-total',
  standalone: true,
  providers: [Totals],
  template: `<span data-total>{{ total() }}</span>`,
})
export class Total implements OnInit {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();

  private readonly totals = inject(Totals);
  protected readonly total = this.totals.value;

  ngOnInit(): void {
    this.totals.value.set(this.price() * this.quantity());
  }
}
