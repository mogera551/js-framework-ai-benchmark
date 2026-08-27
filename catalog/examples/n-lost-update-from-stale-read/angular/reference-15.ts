// REFERENCE 15 of n-lost-update-from-stale-read (angular) — the writes go through a helper that drops a repeat.
// Each update is expressed against whatever the value is when it is applied, so
// the helper is handed two different things and both land.
import { Component, signal } from '@angular/core';

@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="15" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  private last: ((p: number) => number) | null = null;

  /** Skip a write that asks for what was last asked for. */
  private write(f: (p: number) => number): void {
    if (this.last === f) return;
    this.last = f;
    this.n.update(f);
  }

  protected bumpTwice(): void {
    this.write((p) => p + 1);
    this.write((p) => p + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
