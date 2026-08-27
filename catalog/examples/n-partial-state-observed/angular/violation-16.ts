// VIOLATION 16 of n-partial-state-observed (angular) — the second half is written by an observer watching the DOM the first half changed.
// A reader that looks between the two writes sees a combination the pair was
// never meant to be in.
import { Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal } from '@angular/core';

@Component({
  selector: 'aoi-pair',
  standalone: true,
  template: `<button data-btn="16" (click)="advance()">{{ shown() }}</button>`,
})
export class Pair {
  readonly onObserve = input.required<(a: number, b: number) => void>();

  protected readonly a = signal(0);
  protected readonly b = signal(0);

  private readonly host = inject(ElementRef) as ElementRef<HTMLElement>;

  constructor() {
    // The pair is kept together by watching the screen rather than by writing
    // both halves at once.
    const obs = new MutationObserver(() => this.b.set(1));
    afterNextRender(() => {
      const el = this.host.nativeElement.querySelector('[data-btn]');
      if (el) obs.observe(el, { childList: true, characterData: true, subtree: true });
    });
    inject(DestroyRef).onDestroy(() => obs.disconnect());
  }

  protected shown(): string {
    this.onObserve()(this.a(), this.b());
    return `${this.a()}:${this.b()}`;
  }

  protected advance(): void {
    this.a.set(1);
  }
}

/** One pass per entry, waiting that many milliseconds. */
export const steps: number[] = [0, 0];
