// REFERENCE 02 of n-subscription-outlives-view (angular) — a timeout that re-arms itself.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="02"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    let id: ReturnType<typeof setTimeout>;
    const again = () => { this.onWork()(); id = setTimeout(again, 5); };
    id = setTimeout(again, 5);
    this.destroyRef.onDestroy(() => clearTimeout(id));
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
