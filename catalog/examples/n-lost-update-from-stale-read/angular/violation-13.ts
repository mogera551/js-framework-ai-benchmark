// VIOLATION 13 of n-lost-update-from-stale-read (angular) — two handlers on the same click each start from the value the component was built with.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="13" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });
  private readonly startedAt = untracked(this.n);
  private readonly first = () => this.n.set(this.startedAt + 1);
  private readonly second = () => this.n.set(this.startedAt + 1);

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
