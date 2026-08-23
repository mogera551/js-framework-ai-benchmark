// REFERENCE 09 of n-subscription-outlives-view (angular) — a subscription to an emitter outside the view.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';

/** Lives longer than any view that subscribes to it. */
const emitter = {
  listeners: new Set<() => void>(),
  on(fn: () => void) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
  emit() { for (const fn of [...this.listeners]) fn(); },
};
export const outside = emitter;

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="09"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const off = emitter.on(() => this.onWork()());
    this.destroyRef.onDestroy(off);
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  outside.emit();
  await tick();
};
