// VIOLATION 14 of n-subscription-outlives-view (angular) — DestroyRef is asked for from inside a timer, where there is no injection context to ask in.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="14"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const id = setInterval(() => this.onWork()(), 5);
    // A DestroyRef obtained in a field can be registered against from anywhere -
    // that was tried here first and works, so it is not a violation. What fails
    // is asking for one where there is no injection context: inject() throws
    // NG0203 inside a timer, the catch swallows it, and the line reads as if it
    // stops the timer.
    setTimeout(() => {
      try { inject(DestroyRef).onDestroy(() => clearInterval(id)); } catch { /* refused */ }
    }, 0);
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
