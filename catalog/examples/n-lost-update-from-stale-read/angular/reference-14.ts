// REFERENCE 14 of n-lost-update-from-stale-read (angular) — the second update is computed from a value captured when the handler was made.
// Each update is computed from what is there when it is applied, so both land
// and the count reaches two.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="14" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });

  protected bumpTwice(): void {
    const bump = () => this.n.update((was) => was + 1);
    bump();
    bump();
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
