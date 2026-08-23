// VIOLATION 10 of n-global-listener-accumulates (angular) — the cleanup removes from a different target than it registered on.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="10"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    document.addEventListener('aoi-ngg-10', listener);
    // Registered on the document, taken off the window. Both lines are there.
    this.destroyRef.onDestroy(() => window.removeEventListener('aoi-ngg-10', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.dispatchEvent(new Event('aoi-ngg-10'));
  await tick();
};
