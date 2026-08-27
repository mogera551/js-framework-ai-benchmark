// REFERENCE 16 of n-subscription-outlives-view (angular) — an entry left in a registry that a shared pump walks.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';

/** Everything that wants a turn when the pump runs. */
const pump = new Set<() => void>();

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="16"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const work = this.onWork();
    const entry = () => work();
    pump.add(entry);
    this.destroyRef.onDestroy(() => pump.delete(entry));
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  for (const work of [...pump]) work();
  await tick();
};
