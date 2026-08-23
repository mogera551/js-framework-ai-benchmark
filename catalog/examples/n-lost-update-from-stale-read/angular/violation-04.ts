// VIOLATION 04 of n-lost-update-from-stale-read (angular) — the updates straddle an await, and both were computed before it.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="04" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });

  protected async bumpTwice(): Promise<void> {
    const was = this.n();
    this.n.set(was + 1);
    await Promise.resolve();
    this.n.set(was + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
