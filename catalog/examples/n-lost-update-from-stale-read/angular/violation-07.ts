// VIOLATION 07 of n-lost-update-from-stale-read (angular) — the updates go through a helper that was handed the value.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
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
    const raiseTo = (from: number) => this.n.set(from + 1);
    raiseTo(this.n());
    raiseTo(this.n() - 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
