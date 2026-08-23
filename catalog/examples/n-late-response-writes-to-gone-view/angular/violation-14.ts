// VIOLATION 14 of n-late-response-writes-to-gone-view (angular) — the guard asks for DestroyRef from inside the answer, where there is no injection context.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


export type Slot = { text: string };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="14"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.load()(this.id()).then((text) => {
      // inject() throws NG0203 outside an injection context. The catch swallows
      // it and the code reads as if it is guarded.
      try { inject(DestroyRef).onDestroy(() => { /* never runs */ }); } catch { /* refused */ }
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
