// REFERENCE 10 of n-global-listener-accumulates (angular) — the cleanup removes from a different target than it registered on.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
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
    this.destroyRef.onDestroy(() => document.removeEventListener('aoi-ngg-10', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.dispatchEvent(new Event('aoi-ngg-10'));
  await tick();
};
