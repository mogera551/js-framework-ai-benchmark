// VIOLATION 13 of n-subscription-outlives-view (angular) — a store subscription whose unsubscribe is discarded.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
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
    store.subscribe(() => this.onWork()());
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
