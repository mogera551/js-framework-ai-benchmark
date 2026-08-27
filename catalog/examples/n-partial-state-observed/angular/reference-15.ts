// REFERENCE 15 of n-partial-state-observed (angular) — the halves straddle a message from a channel.
// The pair moves in one step, so no reader can land between the two halves.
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
    this.channel.port1.onmessage = () => { this.a.set(1); this.b.set(1); };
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
    setTimeout(() => this.channel.port2.postMessage('both halves'), 0);
  }
}

/** One pass per entry, waiting that many milliseconds. */
export const steps: number[] = [0, 0];
