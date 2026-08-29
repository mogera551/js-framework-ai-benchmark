// REFERENCE 07 of n-global-listener-accumulates (angular) — a delegated listener on the document body.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="07"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    document.body.addEventListener('click', listener);
    this.destroyRef.onDestroy(() => document.body.removeEventListener('click', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.body.dispatchEvent(new Event('click'));
  await tick();
};
