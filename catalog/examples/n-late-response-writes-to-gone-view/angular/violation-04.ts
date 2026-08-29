// VIOLATION 04 of n-late-response-writes-to-gone-view (angular) — the answer is awaited twice inside an async body.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


export type Slot = { text: string };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="04"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    let gone = false;
    this.destroyRef.onDestroy(() => { gone = true; });
    void (async () => {
      const text = await this.load()(this.id());
      await Promise.resolve();
      this.slot().text = text;
    })();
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
