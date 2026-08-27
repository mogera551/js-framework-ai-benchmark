// REFERENCE 15 of n-subscription-outlives-view (angular) — an async iterator the view stops reading but never closes.
// Stopped when the component is destroyed, so it stops with the part of the
// interface it was started for.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';

let notify: (() => void) | null = null;

/** Yields once each time the world says so. */
async function* source(): AsyncGenerator<string> {
  for (;;) {
    await new Promise<void>((r) => { notify = r; });
    yield 'tick';
  }
}

@Component({
  selector: 'aoi-ticker',
  standalone: true,
  template: `<span data-ticker="15"></span>`,
})
export class Ticker implements OnInit {
  readonly onWork = input.required<() => void>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const work = this.onWork();
    let live = true;
    this.destroyRef.onDestroy(() => { live = false; });
    void (async () => {
      for await (const _ of source()) {
        void _;
        if (!live) break;
        work();
      }
    })();
  }
}

export const trigger = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  notify?.();
  await tick();
  await tick();
};
