// REFERENCE 03 of n-global-listener-accumulates (angular) — a subscription to an emitter outside the view.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

/** Outside the view, and longer-lived than any visit to it. */
const emitter = {
  listeners: new Set<() => void>(),
  on(fn: () => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
  emit() { for (const fn of [...this.listeners]) fn(); },
};
export const outside = emitter;

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="03"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const off = emitter.on(() => this.onSignal()());
    this.destroyRef.onDestroy(off);
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  outside.emit();
  await tick();
};
