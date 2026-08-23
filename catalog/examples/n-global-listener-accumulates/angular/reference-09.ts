// REFERENCE 09 of n-global-listener-accumulates (angular) — a listener given an abort signal that the cleanup never fires.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="09"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const controller = new AbortController();
    window.addEventListener('aoi-ngg-09', () => this.onSignal()(), { signal: controller.signal });
    this.destroyRef.onDestroy(() => controller.abort());
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-09'));
  await tick();
};
