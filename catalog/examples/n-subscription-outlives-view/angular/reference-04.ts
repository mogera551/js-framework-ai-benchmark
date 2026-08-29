// REFERENCE 04 of n-subscription-outlives-view (angular) — a listener on the document.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="04"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const listener = () => this.onWork()();
    document.addEventListener('aoi-ng-04', listener);
    this.destroyRef.onDestroy(() => document.removeEventListener('aoi-ng-04', listener));
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  document.dispatchEvent(new Event('aoi-ng-04'));
  await tick();
};
