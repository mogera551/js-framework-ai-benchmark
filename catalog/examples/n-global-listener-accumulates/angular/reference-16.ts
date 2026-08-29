// REFERENCE 16 of n-global-listener-accumulates (angular) — no cleanup at all, because the listener was registered as a one-shot.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="16"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    window.addEventListener('aoi-ngg-16', listener, { once: true });
    this.destroyRef.onDestroy(() => window.removeEventListener('aoi-ngg-16', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  window.dispatchEvent(new Event('aoi-ngg-16'));
  await tick();
};
