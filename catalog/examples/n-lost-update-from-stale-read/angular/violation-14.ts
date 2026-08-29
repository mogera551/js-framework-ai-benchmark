// VIOLATION 14 of n-lost-update-from-stale-read (angular) — the second update is computed from a value captured when the handler was made.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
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
    const captured = this.n();
    const bump = () => this.n.set(captured + 1);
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
