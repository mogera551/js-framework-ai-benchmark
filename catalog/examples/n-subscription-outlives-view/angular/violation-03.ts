// VIOLATION 03 of n-subscription-outlives-view (angular) — a listener on the window.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="03"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    window.addEventListener('aoi-ng-03', () => this.onWork()());
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  window.dispatchEvent(new Event('aoi-ng-03'));
  await tick();
};
