// REFERENCE 11 of n-subscription-outlives-view (angular) — the work is started by a service provided in root, so it is not the view’s to stop.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';
import { Injectable } from '@angular/core';

/** Provided in root, so one of these serves every view and outlives them all.
    Handing back a stop is what lets a view end what it started. */
@Injectable({ providedIn: 'root' })
export class Ticking {
  private id: ReturnType<typeof setInterval> | undefined;
  start(work: () => void) {
    if (this.id !== undefined) clearInterval(this.id);
    this.id = setInterval(work, 5);
    return () => { clearInterval(this.id); this.id = undefined; };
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
    const stop = this.ticking.start(() => this.onWork()());
    this.destroyRef.onDestroy(stop);
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(25);
};
