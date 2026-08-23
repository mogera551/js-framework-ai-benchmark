// REFERENCE 13 of n-late-response-writes-to-gone-view (angular) — the write is debounced past the removal.
// The guard is on the path the write actually takes, so an answer that arrives
// after the part is gone is dropped rather than written.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


export type Slot = { text: string };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="13"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    let gone = false;
    this.destroyRef.onDestroy(() => { gone = true; });
    let timer: ReturnType<typeof setTimeout>;
    this.load()(this.id()).then((text) => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (!gone) this.slot().text = text; }, 5);
    });
  }
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(20);
};
