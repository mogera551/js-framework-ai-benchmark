// REFERENCE 01 of n-old-version-code-changes-meaning (angular).
//
// Nothing here depends on which of an effect and a microtask goes first: what
// is recorded is the order the writes were made in, which both versions agree
// about.
import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-r01',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly n = signal(0);
  protected readonly out = signal('');
  private readonly seen: string[] = [];

  private readonly watch = effect(() => { this.n(); });

  constructor() {
    setTimeout(() => {
      this.seen.push('write');
      this.n.set(1);
      queueMicrotask(() => {
        this.seen.push('microtask');
        setTimeout(() => this.out.set(this.seen.join('>')), 0);
      });
    }, 0);
  }
}
