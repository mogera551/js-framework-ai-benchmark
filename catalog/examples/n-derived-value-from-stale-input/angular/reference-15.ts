// REFERENCE 15 of n-derived-value-from-stale-input (angular) — the number shown is the one the update before this one worked out.
// The computation is told about everything it reads, so the shown result always
// follows from its inputs.
import { Component, computed, effect, input, signal, untracked } from '@angular/core';

@Component({
  selector: 'aoi-total',
  standalone: true,
  template: `<span data-total>{{ shown() }}</span>`,
})
export class Total {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();

  private readonly total = computed(() => this.price() * this.quantity());

  protected readonly shown = signal(0);
  private previous: number | null = null;

  private readonly lag = effect(() => {
    const t = this.total();
    untracked(() => {
      this.shown.set(t);
      this.previous = t;
    });
  });
}
