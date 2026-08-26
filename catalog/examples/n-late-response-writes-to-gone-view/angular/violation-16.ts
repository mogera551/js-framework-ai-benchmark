// VIOLATION 16 of n-late-response-writes-to-gone-view (angular) — the guard is read when the request is made, not when the answer lands.
// The guard exists and is the right guard. It is consulted before the removal
// can have happened, so the answer is written into state the part owned.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';

export type Slot = { text: string };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="16"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    let gone = false;
    this.destroyRef.onDestroy(() => { gone = true; });
    const alive = !gone;   // read here, where it cannot yet be true
    const box = this.slot();
    this.load()(this.id()).then((text) => { if (alive) box.text = text; });
  }
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
};
