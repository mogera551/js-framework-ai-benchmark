// REFERENCE 11 of n-global-listener-accumulates (angular) — an early return steps over the registration that would have taken it off.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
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
    this.destroyRef.onDestroy(() => window.removeEventListener('aoi-ngg-11', listener));
    if (!this.ready()) return;
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-11'));
  await tick();
};
