// VIOLATION 01 of n-global-listener-accumulates (angular) — a listener on the window.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="01"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    window.addEventListener('aoi-ngg-01', () => this.onSignal()());
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  window.dispatchEvent(new Event('aoi-ngg-01'));
  await tick();
};
