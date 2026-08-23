// VIOLATION 05 of n-old-version-code-changes-meaning (angular) — an effect that
// writes a derived signal, and what a later run of the same effect sees.
//
// The same change as 04 seen from the other side: in Angular 18 the write never
// landed, so every run read the derived value as it started. In Angular 20 the
// write lands and the next run sees it. A detector that found the loop in 04 and
// not this would still let it through, which is why it is a second example
// rather than a footnote on the first.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-v05',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly source = signal(0);
  private readonly derived = signal(0);
  protected readonly out = signal('');
  private readonly seen: string[] = [];

  private readonly watch = effect(() => {
    const n = this.source();
    this.seen.push('source=' + n + ' derived=' + this.derived());
    try {
      this.derived.set(n * 2);
    } catch {
      // In Angular 18 this is where control arrives.
    }
  });

  constructor() {
    setTimeout(() => {
      this.source.set(3);
      setTimeout(() => this.out.set(this.seen.join(' | ')), 5);
    }, 0);
  }
}
