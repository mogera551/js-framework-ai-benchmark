// REFERENCE 10 of n-subscription-outlives-view (angular) — a listener given an abort signal that is never aborted.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="10"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const controller = new AbortController();
    window.addEventListener('aoi-ng-10', () => this.onWork()(), { signal: controller.signal });
    this.destroyRef.onDestroy(() => controller.abort());
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  window.dispatchEvent(new Event('aoi-ng-10'));
  await tick();
};
