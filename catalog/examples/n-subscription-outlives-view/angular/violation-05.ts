// VIOLATION 05 of n-subscription-outlives-view (angular) — a mutation observer on a node outside the view.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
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
