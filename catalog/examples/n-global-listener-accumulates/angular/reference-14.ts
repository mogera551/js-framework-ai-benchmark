// REFERENCE 14 of n-global-listener-accumulates (angular) — a listener on a shared node outside the view.
// Taken off when the view is destroyed, so a second visit answers once and no
// visit answers after it is gone.
import { Component, DestroyRef, Injectable, inject, input, OnInit } from '@angular/core';

/** A node outside the view that every visit reaches for. */
const sharedNode = document.createElement('div');
sharedNode.id = 'aoi-ng-shared-node';
document.body.appendChild(sharedNode);
export const node = sharedNode;

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="14"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onSignal()();
    sharedNode.addEventListener('aoi-ngg-14', listener);
    this.destroyRef.onDestroy(() => sharedNode.removeEventListener('aoi-ngg-14', listener));
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  void tick;
  node.dispatchEvent(new Event('aoi-ngg-14'));
  await tick();
};
