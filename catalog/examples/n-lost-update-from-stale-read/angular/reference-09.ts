// REFERENCE 09 of n-lost-update-from-stale-read (angular) — the value is read from a box that is refreshed a turn later than it is written.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="09" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });
  private readonly box = { n: 0 };
  // Refreshed a turn after the value moves, the way a box fed by a redraw is.
  // Refreshed inside the effect itself it would not be stale at all.
  private readonly keepBox = effect(() => {
    const n = this.n();
    setTimeout(() => { this.box.n = n; }, 0);
  });

  protected bumpTwice(): void {
    this.n.update((was) => was + 1);
    this.n.update((was) => was + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
