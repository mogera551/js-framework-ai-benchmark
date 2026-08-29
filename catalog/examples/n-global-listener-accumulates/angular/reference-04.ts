// REFERENCE 04 of n-global-listener-accumulates (angular) — an entry pushed onto a registry outside the view.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

/** A registry outside the view, of the kind an application keeps one of. */
const registry: Array<() => void> = [];
export const shared = {
  all: registry,
  fire() { for (const fn of [...registry]) fn(); },
};

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="04"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const entry = () => this.onSignal()();
    registry.push(entry);
    this.destroyRef.onDestroy(() => { const at = registry.indexOf(entry); if (at !== -1) registry.splice(at, 1); });
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  shared.fire();
  await tick();
};
