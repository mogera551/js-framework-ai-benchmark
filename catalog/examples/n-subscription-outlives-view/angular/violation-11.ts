// VIOLATION 11 of n-subscription-outlives-view (angular) — the work is started by a service provided in root, so it is not the view’s to stop.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';
import { Injectable } from '@angular/core';

/** Provided in root, so one of these serves every view and outlives them all. */
@Injectable({ providedIn: 'root' })
export class Ticking {
  private id: ReturnType<typeof setInterval> | undefined;
  start(work: () => void) {
    if (this.id !== undefined) clearInterval(this.id);
    this.id = setInterval(work, 5);
  }
}

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="11"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);
  private readonly ticking = inject(Ticking);

  ngOnInit(): void {
    this.ticking.start(() => this.onWork()());
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
