// REFERENCE 12 of n-global-listener-accumulates (angular) — a service provided in root does the registering, so it is not the view’s to undo.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

/** Provided in root, so one of these serves every view and outlives them all. */
@Injectable({ providedIn: 'root' })
export class Watching {
  watch(fn: () => void) {
    window.addEventListener('aoi-ngg-12', fn);
  }
  stop(fn: () => void) {
    window.removeEventListener('aoi-ngg-12', fn);
  }
}

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="12"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);
  private readonly watching = inject(Watching);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    this.watching.watch(listener);
    this.destroyRef.onDestroy(() => this.watching.stop(listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-12'));
  await tick();
};
