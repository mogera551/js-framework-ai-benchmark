// VIOLATION 11 of n-global-listener-accumulates (angular) — an early return steps over the registration that would have taken it off.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="11"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  readonly ready = input(false);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    window.addEventListener('aoi-ngg-11', listener);
    // The guard below is about whether to do the rest of the work. It also
    // steps over the line that takes the listener off again.
    if (!this.ready()) return;
    this.destroyRef.onDestroy(() => window.removeEventListener('aoi-ngg-11', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-11'));
  await tick();
};
