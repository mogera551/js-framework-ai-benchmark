// VIOLATION 16 of n-lost-update-from-stale-read (angular) — the writes go through a helper that keeps only the last one asked for.
// Both updates are expressed correctly. The layer between them and the state
// coalesces to the last, so the second discards the first.
import { Component, signal } from '@angular/core';

@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn="16" (click)="bumpTwice()">{{ n() }}</button>`,
})
export class Counter {
  protected readonly n = signal(0);
  private pending: ((p: number) => number) | null = null;

  private ask(f: (p: number) => number): void {
    this.pending = f;                        // the last one asked for wins
    queueMicrotask(() => {
      const g = this.pending;
      if (!g) return;
      this.pending = null;
      this.n.update(g);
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
