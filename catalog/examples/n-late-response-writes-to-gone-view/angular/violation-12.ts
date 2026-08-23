// VIOLATION 12 of n-late-response-writes-to-gone-view (angular) — the write goes through a service provided in root, which outlives the view.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';
import { Injectable } from '@angular/core';

/** Provided in root, so it outlives every view that hands it something to do. */
@Injectable({ providedIn: 'root' })
export class Delivering {
  deliver(answer: Promise<string>, write: (t: string) => void) {
    void answer.then((text) => write(text));
  }
}

export type Slot = { text: string };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="12"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();
  private readonly destroyRef = inject(DestroyRef);
  private readonly delivering = inject(Delivering);

  ngOnInit(): void {
    let gone = false;
    this.destroyRef.onDestroy(() => { gone = true; });
    this.delivering.deliver(this.load()(this.id()), (text) => { this.slot().text = text; });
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
