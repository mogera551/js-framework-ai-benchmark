// REFERENCE 04 of n-old-version-code-changes-meaning (angular).
//
// The value is worked out where it is read rather than by an effect writing
// back into what it is watching, so there is nothing to run away with.
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'aoi-ng-old-r04',
  standalone: true,
  template: `<span data-out>{{ out() }}</span>`,
})
export class Panel {
  private readonly n = signal(3);
  private readonly capped = computed(() => Math.min(this.n(), 3));
  protected readonly out = signal('');

  constructor() {
    setTimeout(() => this.out.set('runs=1,n=' + this.capped()), 20);
  }
}
