// VIOLATION 10 of n-lost-update-from-stale-read (angular) — the value is read from a subject’s stored value, taken before either update.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { Component, computed, effect, signal, untracked } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="10" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  protected readonly pair = signal({ count: 0 });
  private readonly held = new BehaviorSubject(0);
  private readonly publish = effect(() => this.held.next(this.n()));

  protected bumpTwice(): void {
    const was = this.held.value;
    this.n.set(was + 1);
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
