// REFERENCE 11 of n-late-response-writes-to-gone-view (angular) — the write goes through a callback held in a box.
// The guard is on the path the write actually takes, so an answer that arrives
// after the part is gone is dropped rather than written.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


export type Slot = { text: string };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="11"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const box: { write: ((t: string) => void) | null } = { write: (t) => { this.slot().text = t; } };
    this.destroyRef.onDestroy(() => { box.write = null; });
    this.load()(this.id()).then((text) => { box.write?.(text); });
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
