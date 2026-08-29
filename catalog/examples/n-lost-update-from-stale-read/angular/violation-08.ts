// VIOLATION 08 of n-lost-update-from-stale-read (angular) — the value is read from a computed that was frozen at setup.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="08" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });
  private readonly atSetup = computed(() => untracked(this.n));

  protected bumpTwice(): void {
    this.n.set(this.atSetup() + 1);
    this.n.set(this.atSetup() + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
