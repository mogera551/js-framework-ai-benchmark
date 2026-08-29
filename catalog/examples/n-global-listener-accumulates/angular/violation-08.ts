// VIOLATION 08 of n-global-listener-accumulates (angular) — a keyed registry entry under a key that is fresh each visit.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

/** A keyed registry outside the view. */
const byKey = new Map<string, () => void>();
let visits = 0;
export const shared = {
  nextKey: () => 'visit-' + (visits += 1),
  put(key: string, fn: () => void) { byKey.set(key, fn); },
  drop(key: string) { byKey.delete(key); },
  fire() { for (const fn of [...byKey.values()]) fn(); },
};

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="08"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    // The key is new every visit, so nothing is ever replaced and the
    // registry only grows. A keyed registry reads as if it cannot accumulate.
    shared.put(shared.nextKey(), () => this.onSignal()());
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  shared.fire();
  await tick();
};
