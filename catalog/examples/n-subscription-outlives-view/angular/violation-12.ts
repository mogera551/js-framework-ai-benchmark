// VIOLATION 12 of n-subscription-outlives-view (angular) — a media query listener.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';

/** One query object, shared. happy-dom hands back a new object from every call
    to matchMedia, so registering on one and dispatching on another registers
    and dispatches nothing - which reads as a framework that cleans up. */
const mq = window.matchMedia('(min-width: 3px)');
export const query = mq;

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="12"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    mq.addEventListener('change', () => this.onWork()());
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  query.dispatchEvent(new Event('change'));
  await tick();
};
