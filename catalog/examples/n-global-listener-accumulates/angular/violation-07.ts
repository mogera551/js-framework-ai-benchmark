// VIOLATION 07 of n-global-listener-accumulates (angular) — a delegated listener on the document body.
// Showing and hiding the view twice leaves two handlers behind, so one event is
// answered twice.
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
    document.body.addEventListener('click', () => this.onSignal()());
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  document.body.dispatchEvent(new Event('click'));
  await tick();
};
