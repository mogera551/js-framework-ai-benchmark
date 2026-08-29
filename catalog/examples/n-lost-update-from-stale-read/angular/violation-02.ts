// VIOLATION 02 of n-lost-update-from-stale-read (angular) — update() is handed a function that ignores what it is given.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="02" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });

  protected bumpTwice(): void {
    const was = this.n();
    // update() exists to be told what to do with the value as it is. Handed a
    // function that closes over an earlier read instead, it is set() wearing
    // update()'s clothes.
    this.n.update(() => was + 1);
    this.n.update(() => was + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
