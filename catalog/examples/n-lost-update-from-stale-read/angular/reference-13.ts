// REFERENCE 13 of n-lost-update-from-stale-read (angular) — two handlers on the same click each start from the value the component was built with.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="13" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });
  private readonly first = () => this.n.update((was) => was + 1);
  private readonly second = () => this.n.update((was) => was + 1);

  protected bumpTwice(): void {
    this.first();
    this.second();
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
