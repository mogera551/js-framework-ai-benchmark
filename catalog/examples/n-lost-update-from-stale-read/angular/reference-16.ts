// REFERENCE 16 of n-lost-update-from-stale-read (angular) — the writes go through a helper that keeps only the last one asked for.
// Each update is applied against what is there when it is applied, so both land
// and the count reaches two.
import { Component, signal } from '@angular/core';

@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="16" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  private pending: Array<(p: number) => number> = [];

  private ask(f: (p: number) => number): void {
    this.pending.push(f);
    queueMicrotask(() => {
      const fs = this.pending;
      if (!fs.length) return;
      this.pending = [];
      this.n.update((was) => fs.reduce((acc, g) => g(acc), was));
    });
  }

  protected bumpTwice(): void {
    this.ask((p) => p + 1);
    this.ask((p) => p + 1);
  }
}

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
