// VIOLATION 16 of n-global-listener-accumulates (angular) — no cleanup at all, because the listener was registered as a one-shot.
// A one-shot listener removes itself when it fires, which is not the same as
// being removed when the view goes. Two visits leave two of them waiting.
import { Component, input, OnInit } from '@angular/core';

@Component({
  selector: 'aoi-watcher',
  standalone: true,
  template: `<span data-watcher="16"></span>`,
})
export class Watcher implements OnInit {
  readonly onSignal = input.required<() => void>();

  ngOnInit(): void {
    window.addEventListener('aoi-ngg-16', () => this.onSignal()(), { once: true });
  }
}

export const fire = async (tick: () => Promise<void>): Promise<void> => {
  window.dispatchEvent(new Event('aoi-ngg-16'));
  await tick();
};
