// REFERENCE 13 of n-subscription-outlives-view (angular) — a store subscription whose unsubscribe is discarded.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';

/** A store outside the view, of the kind every application has one of. */
const store = {
  watchers: new Set<() => void>(),
  subscribe(fn: () => void) { this.watchers.add(fn); return () => this.watchers.delete(fn); },
  change() { for (const fn of [...this.watchers]) fn(); },
};
export const shared = store;

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="13"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const off = store.subscribe(() => this.onWork()());
    this.destroyRef.onDestroy(off);
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  shared.change();
  await tick();
};
