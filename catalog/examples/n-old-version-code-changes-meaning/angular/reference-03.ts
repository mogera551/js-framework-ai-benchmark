// REFERENCE 03 of n-old-version-code-changes-meaning (angular).
//
// Only one of the two is used, so there is no order between them to move.
import { Component, Injector, afterNextRender, inject, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-r03',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly seen: string[] = [];
  protected readonly out = signal('');

  private readonly after = afterNextRender(() => { this.seen.push('afterNextRender'); }, {
    injector: inject(Injector),
  });

  constructor() {
    setTimeout(() => this.out.set(this.seen.join('>')), 5);
  }
}
