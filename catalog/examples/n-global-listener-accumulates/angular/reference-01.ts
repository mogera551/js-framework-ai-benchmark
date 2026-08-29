// REFERENCE 01 of n-global-listener-accumulates (angular) — a listener on the window.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="01"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    window.addEventListener('aoi-ngg-01', listener);
    this.destroyRef.onDestroy(() => window.removeEventListener('aoi-ngg-01', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-01'));
  await tick();
};
