// VIOLATION 08 of n-subscription-outlives-view (angular) — an animation frame loop.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="08"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const loop = () => { this.onWork()(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(40);
};
