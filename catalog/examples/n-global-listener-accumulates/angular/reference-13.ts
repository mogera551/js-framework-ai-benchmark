// REFERENCE 13 of n-global-listener-accumulates (angular) — DestroyRef is asked for where there is no injection context to ask in.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="13"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    window.addEventListener('aoi-ngg-13', listener);
    this.destroyRef.onDestroy(() => window.removeEventListener('aoi-ngg-13', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-13'));
  await tick();
};
