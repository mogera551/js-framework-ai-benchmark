// VIOLATION 13 of n-global-listener-accumulates (angular) — DestroyRef is asked for where there is no injection context to ask in.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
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
    setTimeout(() => {
      // inject() throws NG0203 outside an injection context; the catch swallows
      // it and the listener stays.
      try {
        inject(DestroyRef).onDestroy(() => window.removeEventListener('aoi-ngg-13', listener));
      } catch { /* refused */ }
    }, 0);
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-13'));
  await tick();
};
