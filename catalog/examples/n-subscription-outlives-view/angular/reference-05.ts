// REFERENCE 05 of n-subscription-outlives-view (angular) — a mutation observer on a node outside the view.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="05"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const observer = new MutationObserver(() => this.onWork()());
    observer.observe(document.body, { attributes: true });
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  document.body.setAttribute('data-aoi-ng-05', String(Math.random()));
  await sleep(10);
};
