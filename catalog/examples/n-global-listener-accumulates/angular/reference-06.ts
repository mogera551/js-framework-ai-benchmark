// REFERENCE 06 of n-global-listener-accumulates (angular) — a media query listener.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

/** One query object, shared: happy-dom hands back a new one from every call to
    matchMedia, and registering on one while dispatching on another would read
    as a framework that cleans up. */
const mq = window.matchMedia('(min-width: 4px)');
export const query = mq;

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="06"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    mq.addEventListener('change', listener);
    this.destroyRef.onDestroy(() => mq.removeEventListener('change', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  query.dispatchEvent(new Event('change'));
  await tick();
};
