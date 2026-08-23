// VIOLATION 07 of n-late-response-writes-to-gone-view (angular) — the request carries an abort signal the write never consults.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


export type Slot = { text: string };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="07"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const controller = new AbortController();
    this.destroyRef.onDestroy(() => controller.abort());
    this.load()(this.id()).then((text) => {
      // The signal is aborted on destruction and never asked about here, so the
      // write lands anyway. The abort reads as the guard.
      this.slot().text = text;
    });
  }
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await tick();
};
