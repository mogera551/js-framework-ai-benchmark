// VIOLATION 06 of n-subscription-outlives-view (angular) — an observable subscribed without takeUntilDestroyed.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';
import { interval } from 'rxjs';

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="06"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    // The single most common way this happens in an Angular application:
    // the subscription is correct in every respect except that nothing ties it
    // to the life of the component.
    interval(5).subscribe(() => this.onWork()());
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
