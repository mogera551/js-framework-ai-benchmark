// VIOLATION 15 of n-global-listener-accumulates (angular) — the cleanup removes a function that was never the one added.
// The registry is one the other examples already use; what is new is the way the
// removal misses. A fresh arrow is a different function, so the handler stays.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="15"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    window.addEventListener('aoi-ngg-15', () => this.onSignal()());
    this.destroyRef.onDestroy(() =>
      window.removeEventListener('aoi-ngg-15', () => this.onSignal()()));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  window.dispatchEvent(new Event('aoi-ngg-15'));
  await tick();
};
