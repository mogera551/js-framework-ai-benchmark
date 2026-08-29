// VIOLATION 06 of n-global-listener-accumulates (angular) — a media query listener.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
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
    mq.addEventListener('change', () => this.onSignal()());
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  query.dispatchEvent(new Event('change'));
  await tick();
};
