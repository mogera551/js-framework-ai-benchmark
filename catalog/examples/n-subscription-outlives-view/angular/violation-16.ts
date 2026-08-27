// VIOLATION 16 of n-subscription-outlives-view (angular) — an entry left in a registry that a shared pump walks.
// Started for this part of the interface and still running after it is gone.
import { Component, input, OnInit } from '@angular/core';

/** Everything that wants a turn when the pump runs. */
const pump = new Set<() => void>();

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="16"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();

  ngOnInit(): void {
    const work = this.onWork();
    pump.add(() => work());
    // and nothing ever takes it out again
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
