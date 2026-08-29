// VIOLATION 11 of n-lost-update-from-stale-read (angular) — both updates are applied to a copy of the state and then written back.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="11" (click)="bumpTwice()">{{ pair().count }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });

  protected bumpTwice(): void {
    const copy = { ...this.pair() };
    this.pair.set({ ...copy, count: copy.count + 1 });
    this.pair.set({ ...copy, count: copy.count + 1 });
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
