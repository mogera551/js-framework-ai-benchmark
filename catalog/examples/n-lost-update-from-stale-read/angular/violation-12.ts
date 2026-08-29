// VIOLATION 12 of n-lost-update-from-stale-read (angular) — the value is read from a plain field that mirrors the signal.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { Component, computed, effect, signal, untracked } from '@angular/core';


@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="12" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });
  private mirror = 0;
  private readonly keepMirror = effect(() => { const n = this.n(); setTimeout(() => { this.mirror = n; }, 0); });

  protected bumpTwice(): void {
    this.n.set(this.mirror + 1);
    this.n.set(this.mirror + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
