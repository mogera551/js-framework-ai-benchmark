// VIOLATION 09 of n-global-listener-accumulates (angular) — a listener given an abort signal that the cleanup never fires.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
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
    // The controller is made and then forgotten.
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-09'));
  await tick();
};
