// VIOLATION 15 of n-partial-state-observed (angular) — the halves straddle a message from a channel.
// A reader that looks between the two writes sees a combination the pair was
// never meant to be in.
import { Component, DestroyRef, inject, input, signal } from '@angular/core';

@Component({
  selector: 'aoi-pair',
  standalone: true,
  template: `<button data-btn="15" (click)="advance()">{{ shown() }}</button>`,
})
export class Pair {
  readonly onObserve = input.required<(a: number, b: number) => void>();

  protected readonly a = signal(0);
  protected readonly b = signal(0);

  private readonly channel = new MessageChannel();

  constructor() {
    this.channel.port1.onmessage = () => this.b.set(1);
    this.channel.port1.start();
    inject(DestroyRef).onDestroy(() => {
      this.channel.port1.onmessage = null;
      this.channel.port1.close();
    });
  }

  protected shown(): string {
    this.onObserve()(this.a(), this.b());
    return `${this.a()}:${this.b()}`;
  }

  protected advance(): void {
    this.a.set(1);
    // Posted from a task rather than from the click, so that the change
    // detection carrying the first half runs before the message carrying the
    // second arrives. When the message is posted is incidental to the shape;
    // what the shape is about is the second half arriving as one.
    setTimeout(() => this.channel.port2.postMessage('the other half'), 0);
  }
}

/** One pass per entry, waiting that many milliseconds. */
export const steps: number[] = [0, 0];
