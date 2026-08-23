// REFERENCE 08 of n-subscription-outlives-view (angular) — an animation frame loop.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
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
    let frame = 0;
    const loop = () => { this.onWork()(); frame = requestAnimationFrame(loop); };
    frame = requestAnimationFrame(loop);
    this.destroyRef.onDestroy(() => cancelAnimationFrame(frame));
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(40);
};
