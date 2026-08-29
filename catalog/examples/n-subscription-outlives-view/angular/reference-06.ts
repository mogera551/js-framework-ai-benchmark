// REFERENCE 06 of n-subscription-outlives-view (angular) — an observable subscribed without takeUntilDestroyed.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="06"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    interval(5).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.onWork()());
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
