// REFERENCE 05 of n-global-listener-accumulates (angular) — an observer on a node outside the view.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="05"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const observer = new MutationObserver(() => this.onSignal()());
    observer.observe(document.body, { attributes: true });
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.body.setAttribute('data-aoi-ngg-05', String(Math.random()));
  await new Promise<void>((r) => setTimeout(r, 10));
};
