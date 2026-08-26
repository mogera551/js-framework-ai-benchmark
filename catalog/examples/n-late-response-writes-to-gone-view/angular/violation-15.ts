// VIOLATION 15 of n-late-response-writes-to-gone-view (angular) — the write is put on a queue that something else drains.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { Component, input, OnInit } from '@angular/core';

export type Slot = { text: string };

const queue: Array<() => void> = [];
const drain = () => { while (queue.length) queue.shift()!(); };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="15"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();

  ngOnInit(): void {
    const box = this.slot();
    this.load()(this.id()).then((text) => { queue.push(() => { box.text = text; }); });
  }
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep;
  await tick();
  drain();
};
