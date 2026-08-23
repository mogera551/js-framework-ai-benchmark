// REFERENCE 07 of n-lost-update-from-stale-read (angular) — the updates go through a helper that was handed the value.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="07" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });

  protected bumpTwice(): void {
    const raise = () => this.n.update((was) => was + 1);
    raise();
    raise();
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
