// VIOLATION 15 of n-subscription-outlives-view (angular) — an async iterator the view stops reading but never closes.
// Started for this part of the interface and still running after it is gone.
import { Component, input, OnInit } from '@angular/core';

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

  ngOnInit(): void {
    const work = this.onWork();
    void (async () => {
      for await (const _ of source()) { void _; work(); }
    })();
    // and nothing ever stops the loop reading it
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
