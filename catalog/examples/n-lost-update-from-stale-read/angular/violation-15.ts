// VIOLATION 15 of n-lost-update-from-stale-read (angular) — the writes go through a helper that drops a repeat.
// Both updates are computed from the same earlier read, so both ask for the
// same value, so the helper takes them for one and the second is dropped.
import { Component, signal, untracked } from '@angular/core';

@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="15" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  private last: number | null = null;

  /** Skip a write that asks for what was last asked for. */
  private write(v: number): void {
    if (this.last === v) return;
    this.last = v;
    this.n.set(v);
  }

  protected bumpTwice(): void {
    const at = untracked(this.n);
    this.write(at + 1);
    this.write(at + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
