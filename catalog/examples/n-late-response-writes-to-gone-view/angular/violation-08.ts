// VIOLATION 08 of n-late-response-writes-to-gone-view (angular) — the answer is delivered over a message channel.
// The answer arrives after the part has been removed and is written into state
// that part owned.
import { Component, DestroyRef, inject, input, OnInit } from '@angular/core';


export type Slot = { text: string };

@Component({
  selector: 'aoi-detail',
  standalone: true,
  template: `<span data-detail="08"></span>`,
})
export class Detail implements OnInit {
  readonly id = input.required<string>();
  readonly load = input.required<(id: string) => Promise<string>>();
  readonly slot = input.required<Slot>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    let gone = false;
    this.destroyRef.onDestroy(() => { gone = true; });
    const channel = new MessageChannel();
    channel.port1.onmessage = (e) => { this.slot().text = String(e.data); };
    channel.port1.start();
    this.load()(this.id()).then((text) => { channel.port2.postMessage(text); });
  }
}

export const expected = 'detail of alpha';

export const settle = async (
  sleep: (ms: number) => Promise<void>,
  tick: () => Promise<void>,
): Promise<void> => {
  void sleep; void tick;
  await sleep(10);
};
